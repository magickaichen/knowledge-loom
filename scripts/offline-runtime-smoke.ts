/** Local host discovery only. No login, prompt, model turn or trust write. */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { once } from "node:events";
import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { SKILLS } from "../src/maintenance/bundle.js";

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "loom-offline-")));
const cwd = path.join(home, "neutral");
const root = path.join(home, ".local/share/knowledge-loom");
const entry = path.join(root, "maintenance.cjs");
fs.mkdirSync(cwd);
const env = {
  HOME: home, PATH: process.env.PATH, CODEX_HOME: path.join(home, ".codex"), CLAUDE_CONFIG_DIR: path.join(home, ".claude"),
  DISABLE_TELEMETRY: "1", DISABLE_AUTOUPDATER: "1", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  TERM: "xterm-256color", GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1",
};
function run(program: string, ...args: string[]) {
  const result = spawnSync(program, args, { cwd, env, encoding: "utf8", timeout: 30000, input: "" });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
async function discover() {
  const child = spawn("codex", ["app-server"], { cwd, env, timeout: 30000, stdio: ["pipe", "pipe", "ignore"] });
  const closed = once(child, "close");
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (message: object) => child.stdin.write(JSON.stringify(message) + "\n");
  async function rpc(id: number, method: string, params: object) {
    send({ id, method, params });
    for (;;) {
      const next = await lines.next();
      assert.ok(!next.done);
      const message = JSON.parse(next.value);
      if (message.id === id) {
        assert.ok(message.result, method);
        return message.result;
      }
    }
  }
  try {
    await rpc(1, "initialize", { clientInfo: { name: "loom-offline", version: "1" }, capabilities: { experimentalApi: true } });
    send({ method: "initialized", params: {} });
    const skills = (await rpc(2, "skills/list", { cwds: [cwd], forceReload: true })).data[0].skills;
    for (const name of SKILLS) {
      const matching = skills.filter((row: {name: string}) => row.name === name);
      assert.equal(matching.length, 1);
      assert.equal(matching[0].enabled, true);
      assert.equal(fs.realpathSync(matching[0].path), fs.realpathSync(path.join(root, "current/skills", name, "SKILL.md")));
    }
    const hooks = (await rpc(3, "hooks/list", { cwds: [cwd] })).data[0].hooks;
    assert.equal(hooks.length, 3);
    for (const hook of hooks) {
      assert.equal(hook.enabled, hook.command !== "/usr/bin/true");
      if (hook.enabled) {
        assert.ok(hook.command.includes(entry));
        assert.equal(hook.trustStatus, "untrusted");
      }
    }
  } finally {
    child.stdin.end();
    await closed;
  }
}
try {
  for (const host of ["codex", "claude"]) console.log(run(host, "--version").trim());
  const hooks = path.join(home, ".codex/hooks.json");
  fs.mkdirSync(path.dirname(hooks), { recursive: true });
  fs.writeFileSync(hooks, JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: "command", command: "/usr/bin/true" }] }] } }));
  fs.writeFileSync(path.join(home, ".codex/config.toml"), '[hooks.state."' + hooks + ':session_start:0:0"]\nenabled=false\n');
  run(process.execPath, path.join(repository, "managed/maintenance.cjs"), "setup", "--source", repository, "--apply");
  for (let round = 1; round <= 2; round++) {
    await discover();
    const log = path.join(home, "startup-" + round);
    run("claude", "--init-only", "--strict-mcp-config", "--setting-sources", "user", "--debug-file", log);
    const output = fs.readFileSync(log, "utf8");
    assert.ok(output.includes("Loaded 4 unique skills") && output.includes("user: 4"));
    assert.ok(output.split("\n").some(line => line.includes(entry) && line.includes("finished with status 0")));
    for (const name of SKILLS) assert.equal(fs.realpathSync(path.join(home, ".claude/skills", name)), fs.realpathSync(path.join(root, "current/skills", name)));
    for (const host of ["codex", "claude"]) for (const mode of ["project", "skill"]) {
      const result = JSON.parse(run(process.execPath, entry, "route", "--runtime", host, "--mode", mode, "--operation", "read-only"));
      if (mode === "skill") assert.equal(result.skillRoot, fs.realpathSync(path.join(root, "current/skills")));
      else assert.equal(result.release.status, "not-applicable");
    }
    console.log("PASS cold start", round, "four skills per host, four routes, Claude startup, Codex disabled custom command and two untrusted Loom hooks");
  }
} finally { fs.rmSync(home, { recursive: true, force: true }); }
