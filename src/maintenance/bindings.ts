import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { permission, type Change } from "./configuration.js";
import { isUnknownRecord } from "../knowledge-loom/contract.js";

function canonical(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (isUnknownRecord(value)) return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  return JSON.stringify(value);
}

function codexState(home: string): Record<string, unknown> {
  const file = path.join(home, ".codex/config.toml");
  if (!fs.lstatSync(file, { throwIfNoEntry: false })) return {};
  permission(file);
  // Only export the hook controls. The rest of config.toml may contain credentials.
  const parsed = spawnSync("python3", ["-I", "-B", "-c", `
import sys,json,tomllib
c=tomllib.loads(sys.stdin.buffer.read().decode("utf8"))
for section in [c,*c.get("profiles",{}).values()]:
    features=section.get("features",{})
    if any(features.get(k,True) is not True for k in ("hooks","codex_hooks")):
        sys.exit(2)
    if section is not c and "hooks" in section: sys.exit(3)
for name,plugin in c.get("plugins",{}).items():
    if name.split("@")[0]=="knowledge-loom" and plugin.get("enabled") is not False: sys.exit(3)
hooks=c.get("hooks",{})
if set(hooks)-{"state"}: sys.exit(3)
print(json.dumps(hooks.get("state",{}),allow_nan=False))
`], { input: fs.readFileSync(file), encoding: "utf8", timeout: 5000 });
  if (parsed.status === 2) throw new Error("Codex hooks disabled");
  if (parsed.status !== 0) throw new Error("unverified Codex hook configuration (requires Python 3.11+ and no conflicting owners)");
  const state: unknown = JSON.parse(parsed.stdout);
  if (!isUnknownRecord(state)) throw new Error("invalid Codex hook state");
  return state;
}

// Resolve positional keys against the actual command at that position before
// comparing snapshots. A recorded hash is evidence of a decision, never proof
// that the host currently trusts the command.
export function bindingSnapshot(home: string, changes: Change[]) {
  const evidence: unknown[] = [];
  const decisions: unknown[] = [];
  for (const change of changes.filter(item => item.path.endsWith(".json"))) {
    const codex = change.path.endsWith("/.codex/hooks.json");
    const state = codex ? codexState(home) : {};
    const hooks = JSON.parse(change.after).hooks;
    for (const [event, key] of [["SessionStart","session_start"], ["UserPromptSubmit","user_prompt_submit"], ["PreToolUse","pre_tool_use"]] as const) {
      if (codex && event === "PreToolUse") continue;
      const others = [];
      let managedSeen = false;
      for (const [index, group] of hooks[event].entries()) {
        if (!Array.isArray(group?.hooks)) throw new Error("invalid hook group");
        const managed = group.hooks.some((hook: {command?: string}) => hook.command?.includes("knowledge-loom/maintenance.cjs"));
        if (managed) {
          managedSeen = true;
          evidence.push(canonical([change.path, event, group]));
        }
        else {
          // Only commute past literal, disjoint tool names. Wildcards, regexes
          // and unknown matchers may apply to the same invocation.
          const disjoint = event === "PreToolUse" && typeof group.matcher === "string" &&
            group.matcher.split("|").every((name: string) => ["Bash", "Edit", "Write", "Glob", "Grep"].includes(name));
          others.push([group, disjoint ? null : managedSeen]);
        }
        if (!codex) continue;
        for (const [slot, hook] of group.hooks.entries()) {
          const id = change.path + ":" + key + ":" + index + ":" + slot;
          if (!Object.hasOwn(state, id)) continue;
          const original = JSON.parse(change.before || "{}").hooks?.[event]?.[index];
          if (canonical(original) !== canonical(group)) throw new Error("cannot transfer Codex decision to another command");
          const decision = state[id];
          if (!isUnknownRecord(decision) || ("enabled" in decision && typeof decision.enabled !== "boolean") || (managed && decision.enabled === false)) throw new Error("disabled or invalid managed hook decision");
          decisions.push({ event, command: hook.command, matcher: group.matcher, decision });
          evidence.push(canonical([event, group, slot, decision]));
          delete state[id];
        }
      }
      evidence.push(canonical([change.path, event, others]));
    }
    for (const id of Object.keys(state)) {
      if (id.startsWith(change.path + ":session_start:") || id.startsWith(change.path + ":user_prompt_submit:")) throw new Error("unresolved Codex hook decision");
    }
  }
  const hash = createHash("sha256").update(canonical(evidence.sort())).digest("hex");
  return { hash, decisions };
}
