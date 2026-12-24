import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { routed, copyFixture, PACKAGE_ROOT, temporaryDirectory, copyReleaseFixture } from "./helpers.ts";

function cli(home: string, ...args: string[]) {
  const result = spawnSync(process.execPath, ["dist/maintenance.cjs", ...args, "--home", home], { cwd: PACKAGE_ROOT, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return JSON.parse(result.stdout);
}
test("setup previews external shared-owner routing without changing a home", (t) => {
  const home = fs.realpathSync(temporaryDirectory(t));
  const preview = cli(home, "setup", "--source", PACKAGE_ROOT);
  assert.equal(preview.status, "preview");
  assert.equal(preview.owner, "shared-skills");
  assert.equal(preview.automaticMaintenance, false);
  assert.deepEqual(fs.readdirSync(home), []);
  assert.ok(preview.changes.some((change: { path: string }) => change.path.endsWith(".codex/AGENTS.md")));
  assert.ok(preview.changes.some((change: { path: string }) => change.path.endsWith(".claude/CLAUDE.md")));
  for (const file of [".codex/hooks.json", ".claude/settings.json"]) {
    const { hooks } = JSON.parse(preview.changes.find((change: { path: string }) => change.path.endsWith(file)).proposed);
    assert.deepEqual(hooks.UserPromptSubmit, hooks.SessionStart, file);
  }
});
test("setup applies twice, preserves unrelated instructions/settings and verifies the external route", (t) => {
  const home = fs.realpathSync(temporaryDirectory(t));
  fs.mkdirSync(path.join(home, ".claude"));
  fs.writeFileSync(path.join(home, ".claude/CLAUDE.md"), "Keep my guidance.\n");
  fs.writeFileSync(path.join(home, ".claude/settings.json"), JSON.stringify({ model: "keep", hooks: { Stop: [{ hooks: [{ type: "command", command: "echo keep" }] }] } }));
  fs.mkdirSync(path.join(home, ".codex"));
  fs.writeFileSync(path.join(home, ".codex/hooks.json"), JSON.stringify({ hooks: { UserPromptSubmit: [{ hooks: [{ type: "command", command: "echo keep" }] }] } }));
  const first = cli(home, "setup", "--source", PACKAGE_ROOT, "--apply");
  assert.equal(first.status, "configured");
  assert.equal(first.automaticMaintenance, false); // Runtime execution must be observed separately.
  const before = fs.readFileSync(path.join(home, ".claude/settings.json"), "utf8");
  const codexBefore = fs.readFileSync(path.join(home, ".codex/hooks.json"), "utf8");
  type HookGroups = { hooks: [{ command: string }] }[];
  const commands = (groups: HookGroups) => groups.map((group) => group.hooks[0].command);
  const claude = JSON.parse(before) as { hooks: Record<string, HookGroups> }, codex = JSON.parse(codexBefore) as { hooks: Record<string, HookGroups> };
  assert.deepEqual(commands(claude.hooks.UserPromptSubmit!), commands(claude.hooks.SessionStart!));
  assert.deepEqual(commands(codex.hooks.UserPromptSubmit!), ["echo keep", ...commands(codex.hooks.SessionStart!)]);
  assert.deepEqual(JSON.parse(before).hooks.Stop, [{ hooks: [{ type: "command", command: "echo keep" }] }]);
  const second = cli(home, "setup", "--source", PACKAGE_ROOT, "--apply");
  assert.equal(second.status, "configured");
  assert.equal(fs.readFileSync(path.join(home, ".claude/settings.json"), "utf8"), before);
  assert.equal(fs.readFileSync(path.join(home, ".codex/hooks.json"), "utf8"), codexBefore);
  assert.match(fs.readFileSync(path.join(home, ".claude/CLAUDE.md"), "utf8"), /^Keep my guidance\.\n/);
  assert.equal(JSON.parse(before).model, "keep");
  assert.equal(cli(home, "route", "--mode", "project").vault.status, "not-applicable");
  assert.equal(fs.realpathSync(path.join(home, ".claude/skills/use-knowledge-vault")), fs.realpathSync(path.join(home, ".agents/skills/use-knowledge-vault")));
});
test("setup rewrites a stale managed block between user instructions to the startup routing text", (t) => {
  const home = fs.realpathSync(temporaryDirectory(t));
  const files = [".claude/CLAUDE.md", ".codex/AGENTS.md"].map((file) => path.join(home, file));
  const readInstructions = () => files.map((file) => fs.readFileSync(file, "utf8"));
  const stale = "<!-- knowledge-loom routing -->\nReread the resulting contract and instruction roots before retrieval.\n<!-- /knowledge-loom routing -->";
  for (const file of files) { fs.mkdirSync(path.dirname(file)); fs.writeFileSync(file, `Keep my guidance.\n${stale}\nKeep my closing guidance.\n`); }
  cli(home, "setup", "--source", PACKAGE_ROOT, "--apply");
  const configured = readInstructions();
  cli(home, "setup", "--source", PACKAGE_ROOT, "--apply");
  assert.deepEqual(readInstructions(), configured);
  for (const [index, runtime] of ["claude", "codex"].entries()) {
    const [, block] = /^Keep my guidance\.\n(<!-- knowledge-loom routing -->\n[\s\S]*<!-- \/knowledge-loom routing -->)\nKeep my closing guidance\.\n$/.exec(configured[index]!) ?? [];
    if (!block) assert.fail(configured[index]);
    assert.match(block, /--operation read-only/);
    assert.match(block, /Run the matching route on every actual access/);
    assert.match(block, /Reread the contract and instruction roots before retrieval when the route reports vault status\s+integrated or release status\s+updated;/);
    assert.doesNotMatch(block, /Reread the resulting/);
    const startup = spawnSync(process.execPath, ["dist/maintenance.cjs", "hook", "--home", home, "--runtime", runtime], { cwd: PACKAGE_ROOT, input: JSON.stringify({ hook_event_name: "SessionStart", cwd: home }), encoding: "utf8" });
    assert.equal(startup.status, 0, startup.stderr);
    assert.equal(JSON.parse(startup.stdout).hookSpecificOutput.additionalContext, block, runtime);
  }
  assert.equal(cli(home, "runtime-status").status, "configured");
});
test("duplicate migration is explicit, preserves plugin caches and ordinary backups, and refuses local edits", (t) => {
  const home = fs.realpathSync(temporaryDirectory(t));
  fs.cpSync(path.join(PACKAGE_ROOT, "skills"), path.join(home, ".agents/skills"), { recursive: true });
  fs.cpSync(path.join(PACKAGE_ROOT, "skills"), path.join(home, ".claude/skills"), { recursive: true });
  fs.writeFileSync(path.join(home, ".claude/settings.json"), JSON.stringify({ enabledPlugins: { "knowledge-loom@knowledge-loom": true, "other@other": true } }));
  const preview = cli(home, "setup", "--source", PACKAGE_ROOT);
  assert.equal(preview.duplicates.length, 4);
  assert.deepEqual(preview.plugins.claude, ["knowledge-loom@knowledge-loom"]);
  const refused = spawnSync(process.execPath, ["dist/maintenance.cjs", "setup", "--home", home, "--source", PACKAGE_ROOT, "--apply"], { encoding: "utf8" });
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /--migrate/);
  const changed = path.join(home, ".claude/skills/use-knowledge-vault/SKILL.md");
  fs.appendFileSync(changed, "\nLocal customization\n");
  const collision = spawnSync(process.execPath, ["dist/maintenance.cjs", "setup", "--home", home, "--source", PACKAGE_ROOT, "--apply", "--migrate"], { encoding: "utf8" });
  assert.notEqual(collision.status, 0);
  assert.match(collision.stderr, /local modification/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(home, ".claude/settings.json"), "utf8")).enabledPlugins["knowledge-loom@knowledge-loom"], true);
  fs.copyFileSync(path.join(PACKAGE_ROOT, "skills/use-knowledge-vault/SKILL.md"), changed);
  cli(home, "setup", "--source", PACKAGE_ROOT, "--apply", "--migrate");
  const settings = JSON.parse(fs.readFileSync(path.join(home, ".claude/settings.json"), "utf8"));
  assert.equal(settings.enabledPlugins["knowledge-loom@knowledge-loom"], false);
  assert.equal(settings.enabledPlugins["other@other"], true);
  assert.ok(fs.existsSync(path.join(home, ".local/share/knowledge-loom/runtime-backups/.claude/skills/use-knowledge-vault/SKILL.md")));
});
test("external access works with an old skill and shares release/daily checks across continuing runtime calls", async (t) => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const { copyFixture } = await import("./helpers.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  const source = path.join(home, "old-source");
  fs.cpSync(path.join(PACKAGE_ROOT, "skills"), path.join(source, "skills"), { recursive: true });
  fs.writeFileSync(path.join(source, "package.json"), '{"version":"0.7.0"}');
  for (const name of ["use-knowledge-vault", "init-knowledge-vault", "audit-knowledge-vault", "manage-current-focus"]) fs.writeFileSync(path.join(source, "skills", name, "SKILL.md"), `---\nname: ${name}\n---\nOld instructions without maintenance.\n`);
  cli(home, "setup", "--source", source, "--apply");
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const git = (cwd: string, ...args: string[]) => {
    const result = spawnSync("git", ["-C", cwd, "-c", "user.name=Example", "-c", "user.email=example@example.com", ...args], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr); return result.stdout.trim();
  };
  const contract = path.join(vault, "KNOWLEDGE_VAULT.md");
  fs.writeFileSync(contract, fs.readFileSync(contract, "utf8").replace("type: none", "type: git").replace("sync:\n  mode: none", "sync:\n  mode: git-remote-push\n  inbound:\n    mode: fast-forward\n    remote: origin\n    branch: main"));
  const remote = path.join(home, "remote.git");
  git(home, "init", "--bare", "--initial-branch=main", remote);
  git(vault, "init", "--initial-branch=main"); git(vault, "config", "user.name", "Example"); git(vault, "config", "user.email", "example@example.com"); git(vault, "add", "."); git(vault, "commit", "-m", "Initial"); git(vault, "remote", "add", "origin", remote); git(vault, "push", "-u", "origin", "main");
  const other = path.join(home, "other"); git(home, "clone", remote, other);
  let now = 1_800_000_000_000, lookups = 0;
  const ports = { cwd: vault, now: () => now, releases: { async list() { lookups++; return [{ version: "0.7.0", published: true, prerelease: false, revision: "a".repeat(40) }]; }, async stage(_release: unknown, target: string) { fs.cpSync(source, target, { recursive: true }); } } };
  const access = (runtime: string, extra: string[] = []) => {
    const operation = extra.includes("--operation") ? extra[extra.indexOf("--operation") + 1] : "access";
    const args = operation === "read-only" ? ["--home", home, "--runtime", runtime, ...extra]
      : [...routed(home, vault, runtime, operation, extra.includes("--resolution") ? extra[extra.indexOf("--resolution") + 1] : undefined), ...extra.filter(value => value !== "--operation" && value !== operation)];
    return runRuntime("route", args, ports) as Promise<any>;
  };
  const first = await access("codex", ["--loaded-version", "0.6.0"]);
  assert.equal(first.release.installedVersion, "0.7.0"); assert.equal(first.release.loadedVersion, "0.6.0"); assert.equal(first.vault.status, "current");
  const { withVaultLock } = await import("../src/knowledge-loom/vault-lock.ts");
  const held = await withVaultLock(vault, () => runRuntime("hook", ["--home", home, "--runtime", "claude"], { ...ports, hookInput: { hook_event_name: "PreToolUse", cwd: vault, tool_name: "Read", tool_input: { file_path: path.join(vault, "INDEX.md") } } }));
  assert.equal(held.acquired, true);
  if (held.acquired) {
    const hook = held.value as { hookSpecificOutput: { additionalContext: string; permissionDecision?: string } };
    assert.equal(JSON.parse(hook.hookSpecificOutput.additionalContext).vault.check, "read-only");
    assert.equal(hook.hookSpecificOutput.permissionDecision, undefined);
  }
  const { maintain } = await import("../src/maintenance/maintenance.ts");
  let queued!: Promise<unknown>;
  const blocked = await withVaultLock(vault, async () => {
    queued = access("claude");
    const contender = await maintain({ command: "use", home, lockWaitMs: 0 }, ports);
    assert.equal(contender.status, "busy");
    fs.appendFileSync(path.join(vault, "PRIVACY.md"), "Offline only.");
  });
  assert.ok(blocked.acquired);
  await assert.rejects(queued, /stale/);
  git(vault, "restore", "PRIVACY.md");
  const cached = await access("claude"); assert.equal(cached.vault.check, "cached"); assert.equal(cached.release.status, "not-due"); assert.equal(lookups, 1);
  fs.writeFileSync(path.join(other, "remote.md"), "# Remote addition\n"); git(other, "add", "."); git(other, "commit", "-m", "Remote addition"); git(other, "push");
  now += 86_400_000;
  assert.equal((await access("codex")).vault.status, "integrated");
  assert.equal(fs.readFileSync(path.join(vault, "remote.md"), "utf8"), "# Remote addition\n");
  fs.writeFileSync(path.join(other, "deferred.md"), "# Deferred remote addition\n"); git(other, "add", "deferred.md"); git(other, "commit", "-m", "Deferred addition"); git(other, "push");
  fs.appendFileSync(path.join(vault, "INDEX.md"), "\nUnfinished local work\n");
  now += 86_400_000;
  const deferred = await access("claude");
  assert.equal(deferred.vault.status, "behind");
  assert.match(fs.readFileSync(path.join(vault, "INDEX.md"), "utf8"), /Unfinished local work/);
  git(vault, "restore", "INDEX.md"); // Test-owned hunk only.
  now += 5 * 86_400_000;
  const due = await access("codex", ["--mode", "skill", "--operation", "read-only"]);
  assert.equal(due.release.freshness, "stale");
  assert.equal(due.release.installedVersion, "0.7.0");
  assert.equal(due.vault.status, "behind");
  assert.equal(lookups, 1);
  await access("claude"); assert.equal(lookups, 2);
  const project = path.join(home, "project"); fs.mkdirSync(project);
  const { runCli } = await import("../src/knowledge-loom/cli.ts");
  const registry = path.join(home, ".config/knowledge-vault/registry.yaml");
  const quiet = { write(_value: string) {} };
  assert.equal(await runCli(["register", "acme-work", vault, "--registry", registry, "--apply"], { stdout: quiet }), 0);
  assert.equal(await runCli(["associate", "acme-work", project, "--registry", registry, "--apply"], { stdout: quiet }), 0);
  const associated = await runRuntime("route", ["--home", home], { ...ports, cwd: project }) as any;
  assert.equal(associated.vault.root, fs.realpathSync(vault));
  // Transport failure preserves local work and durable pending publication.
  fs.renameSync(remote, remote + ".offline"); now += 86_400_000;
  assert.equal((await access("codex")).vault.status, "unavailable");
  fs.writeFileSync(path.join(vault, "local.md"), "# Local addition\n"); git(vault, "add", "local.md"); git(vault, "commit", "-m", "Local addition");
  assert.equal((await access("claude", ["--operation", "sync"])).vault.status, "pending");
  fs.renameSync(remote + ".offline", remote); now += 300_000;
  assert.equal((await access("codex", ["--operation", "sync"])).vault.status, "synchronized");
  // A rejected push bypasses today's cached access and returns evidence to this runtime.
  fs.writeFileSync(path.join(other, "race.md"), "# Concurrent contribution\n"); git(other, "add", "race.md"); git(other, "commit", "-m", "Concurrent contribution"); git(other, "pull", "--rebase"); git(other, "push");
  fs.writeFileSync(path.join(vault, "next.md"), "# Next local contribution\n"); git(vault, "add", "next.md"); git(vault, "commit", "-m", "Next contribution");
  const pending = await access("claude", ["--operation", "sync"]);
  assert.equal(pending.vault.status, "needs-reconciliation");
  const resolution = path.join(home, "resolution.json");
  fs.writeFileSync(resolution, JSON.stringify({ ours: pending.vault.evidence.ours, theirs: pending.vault.evidence.theirs, rationale: "Independent synthetic contributions are additive according to the common ancestor and both file contents.", files: [] }));
  assert.equal((await access("claude", ["--operation", "sync", "--resolution", resolution])).vault.status, "synchronized");
  assert.equal(fs.readFileSync(path.join(vault, "race.md"), "utf8"), "# Concurrent contribution\n");
  assert.equal(git(vault, "rev-parse", "HEAD"), git(remote, "rev-parse", "main"));
});
test("ordinary conversation, startup and no associated vault cause no maintenance calls", async (t) => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  let lookups = 0;
  const result = await runRuntime("route", ["--home", home], { cwd: home, releases: { async list() { lookups++; throw new Error("unexpected network"); }, async stage() { throw new Error("unexpected staging"); } } }) as any;
  assert.equal(result.release.status, "not-applicable"); assert.equal(lookups, 0);
  for (const runtime of ["codex", "claude"]) for (const event of ["SessionStart", "UserPromptSubmit", "PreToolUse"]) {
    const hook = spawnSync(process.execPath, ["dist/maintenance.cjs", "hook", "--home", home, "--runtime", runtime], { input: JSON.stringify({ hook_event_name: event, prompt: "hello" }), encoding: "utf8" });
    assert.equal(hook.status, 0, hook.stderr);
    if (event === "SessionStart") assert.match(JSON.parse(hook.stdout).hookSpecificOutput.additionalContext, /Run the matching route on every actual access/);
    else assert.deepEqual(JSON.parse(hook.stdout), {});
  }
  assert.deepEqual(fs.readdirSync(home), []);
});
test("prompt and startup hooks deliver the applicability notice for the event's cwd", async (t) => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const { copyFixture } = await import("./helpers.ts");
  const { runCli } = await import("../src/knowledge-loom/cli.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  const git = (cwd: string, ...args: string[]) => {
    const result = spawnSync("git", ["-C", cwd, "-c", "user.name=Example", "-c", "user.email=example@example.com", ...args], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
  };
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  fs.chmodSync(path.join(vault, "INDEX.md"), 0); // Computing the notice reads no note.
  const project = path.join(home, "project"); fs.mkdirSync(project);
  git(project, "init", "--initial-branch=main"); git(project, "commit", "--allow-empty", "-m", "Initial");
  const worktree = path.join(home, "worktree"); git(project, "worktree", "add", worktree);
  const unrelated = path.join(home, "unrelated"); fs.mkdirSync(unrelated);
  const registry = path.join(home, ".config/knowledge-vault/registry.yaml");
  const quiet = { write(_value: string) {} };
  assert.equal(await runCli(["register", "acme-work", vault, "--registry", registry, "--apply"], { stdout: quiet }), 0);
  assert.equal(await runCli(["associate", "acme-work", project, "--registry", registry, "--apply"], { stdout: quiet }), 0);
  const ports = { releases: { async list(): Promise<never> { throw new Error("unexpected network"); }, async stage() { throw new Error("unexpected staging"); } } };
  const hook = (runtime: string, event: string, cwd: string) => runRuntime("hook", ["--home", home, "--runtime", runtime], { ...ports, hookInput: { hook_event_name: event, cwd, prompt: "What changed on the project?" } }) as Promise<any>;
  const routingOnly: Record<string, string> = {};
  const scenarios = [
    { cwd: path.join(vault, "Projects"), source: "its ancestor contract" },
    { cwd: project, source: "a registry association" },
    { cwd: worktree, source: "a registry association" },
    { cwd: unrelated, source: undefined },
  ];
  for (const runtime of ["codex", "claude"]) for (const { cwd, source } of scenarios) {
    const notice = source && `Knowledge Loom: this directory is associated with vault \`acme-work\` (\`${fs.realpathSync(vault)}\`) by ${source}.`;
    const startup = await hook(runtime, "SessionStart", cwd);
    const prompt = await hook(runtime, "UserPromptSubmit", cwd);
    assert.equal(startup.hookSpecificOutput.hookEventName, "SessionStart");
    const [routing, appended] = startup.hookSpecificOutput.additionalContext.split("<!-- /knowledge-loom routing -->\n");
    assert.match(routing, /^<!-- knowledge-loom routing -->\n[\s\S]*Run the matching route on every actual access/);
    if (!notice) {
      assert.equal(appended, undefined, `${runtime} ${cwd}`);
      assert.deepEqual(prompt, {}, `${runtime} ${cwd}`);
      routingOnly[runtime] = startup.hookSpecificOutput.additionalContext;
      continue;
    }
    assert.ok(appended?.startsWith(notice), `${runtime} ${cwd}: ${appended}`);
    assert.match(appended, /invoke `use-knowledge-vault` before the primary task/);
    assert.deepEqual(prompt, { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: appended } });
  }
  assert.equal(fs.existsSync(path.join(home, ".local/state")), false); // No vault access.
  const registryText = fs.readFileSync(registry, "utf8");
  for (const unreadable of [() => fs.writeFileSync(registry, "schema_version: [unreadable\n"), () => { fs.writeFileSync(registry, registryText); fs.chmodSync(registry, 0); }]) {
    unreadable();
    for (const runtime of ["codex", "claude"]) {
      assert.deepEqual(await hook(runtime, "UserPromptSubmit", project), {});
      assert.equal((await hook(runtime, "SessionStart", project)).hookSpecificOutput.additionalContext, routingOnly[runtime]);
    }
  }
});
test("setup refuses a runtime directory symlink escaping the selected home before any external write", (t) => {
  const temporary = temporaryDirectory(t);
  const home = path.join(temporary, "home"), external = path.join(temporary, "external");
  fs.mkdirSync(home); fs.mkdirSync(external);
  fs.writeFileSync(path.join(external, "CLAUDE.md"), "External user guidance\n");
  fs.symlinkSync(external, path.join(home, ".claude"));
  const result = spawnSync(process.execPath, ["dist/maintenance.cjs", "setup", "--home", home, "--source", PACKAGE_ROOT, "--apply"], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /outside.*home|escapes.*home/);
  assert.deepEqual(fs.readdirSync(external), ["CLAUDE.md"]);
  assert.equal(fs.readFileSync(path.join(external, "CLAUDE.md"), "utf8"), "External user guidance\n");
});
test("migration of an existing runtime-specific bootstrap keeps shared skills tracked by the updater", async (t) => {
  const home = fs.realpathSync(temporaryDirectory(t));
  const source = copyReleaseFixture(path.join(home, "source"), "0.8.0");
  const legacy = path.join(home, ".codex/skills");
  fs.cpSync(path.join(PACKAGE_ROOT, "skills"), legacy, { recursive: true });
  cli(home, "bootstrap", "--source", source, "--target", legacy);
  cli(home, "setup", "--source", source, "--apply", "--migrate");
  const status = cli(home, "status");
  const shared = path.join(home, ".agents/skills/use-knowledge-vault");
  assert.ok(status.installations.some((installation: { target: string }) => installation.target === shared));
  assert.ok(fs.lstatSync(shared).isSymbolicLink());
  assert.equal(fs.realpathSync(shared), fs.realpathSync(path.join(legacy, "use-knowledge-vault")));
  for (const installation of status.installations) assert.equal(fs.readlinkSync(installation.target), path.join(home, ".local/share/knowledge-loom/current/skills", path.basename(installation.target)));
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const initial = [...routed(home, vault), "--mode", "skill"];
  const updated = await runRuntime("route", initial, { cwd: vault, releases: { async list() { return [{ version: "0.9.0", published: true, prerelease: false, revision: "b".repeat(40) }]; }, async stage(_release: unknown, target: string) {
    fs.cpSync(path.join(PACKAGE_ROOT, "skills"), path.join(target, "skills"), { recursive: true }); fs.writeFileSync(path.join(target, "package.json"), '{"version":"0.9.0"}');
  } } }) as any;
  assert.equal(updated.vault.status, "governance-required");
  await assert.rejects(runRuntime("route", initial, { cwd: vault }), /installed release changed/);
  assert.equal(updated.release.status, "updated"); assert.equal(updated.release.installedVersion, "0.9.0");
  assert.equal(fs.realpathSync(shared), fs.realpathSync(path.join(legacy, "use-knowledge-vault")));
});
test("verified advisories return to the active runtime before vault operations and bind its assessment", async (t) => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const { copyFixture } = await import("./helpers.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  const source = copyReleaseFixture(path.join(home, "source"), "0.8.0");
  cli(home, "setup", "--source", source, "--apply");
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const ports = { cwd: vault, releases: { async list() { return [{ version: "0.8.0", published: true, prerelease: false, revision: "a".repeat(40) }]; }, async stage(_release: unknown, target: string) {
    fs.cpSync(path.join(PACKAGE_ROOT, "skills"), path.join(target, "skills"), { recursive: true });
    fs.writeFileSync(path.join(target, "package.json"), '{"version":"0.8.0"}');
    fs.writeFileSync(path.join(target, "data-integrity-advisories.json"), JSON.stringify([{ id: "example", affectedVersions: ["0.8.0"], message: "Synthetic advisory requiring operation assessment.", url: "https://github.com/magickaichen/knowledge-loom/issues/47" }]));
  } } };
  const paused = await runRuntime("route", routed(home, vault), ports) as any;
  assert.equal(paused.vault.status, "advisory-assessment-required");
  assert.equal(paused.release.advisories[0].id, "example");
  const decision = path.join(home, "assessment.json");
  fs.writeFileSync(decision, JSON.stringify({ ...paused.assessmentRequest, proceed: true, rationale: "This synthetic contract has no inbound integration; the advisory is inapplicable to this operation." }));
  const strict = ["--home", home, "--operation", "read-only"];
  const local = await runRuntime("route", strict, ports) as any;
  assert.equal(local.assessmentRequest.operation, "read-only");
  assert.equal(local.release.advisories[0].id, "example");
  await assert.rejects(runRuntime("route", [...strict, "--advisory-assessment", decision], ports), /assessment/);
  const matching = path.join(home, "local-assessment.json");
  fs.writeFileSync(matching, JSON.stringify({ ...local.assessmentRequest, proceed: true, rationale: "No inbound integration." }));
  await assert.rejects(runRuntime("route", [...strict, "--advisory-assessment", matching], ports), /read-only/);
  assert.equal((await runRuntime("route", strict, ports) as any).vault.status, "advisory-assessment-required");
  await assert.rejects(runRuntime("route", [...strict, "--operation", "sync"], ports), /operation/);
  const allowed = await runRuntime("route", [...routed(home, vault), "--advisory-assessment", decision], ports) as any;
  assert.equal(allowed.vault.status, "not-enabled");
  await assert.rejects(runRuntime("route", [...routed(home, vault, "codex", "sync"), "--advisory-assessment", decision], ports), /assessment/);
});
test("setup reports a busy maintenance owner without writing pending runtime configuration", async (t) => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  cli(home, "setup", "--source", PACKAGE_ROOT, "--apply");
  const instruction = path.join(home, ".claude/CLAUDE.md"); fs.unlinkSync(instruction);
  let release!: () => void, started!: () => void;
  const inFlight = new Promise<void>((resolve) => { started = resolve; });
  const held = new Promise<void>((resolve) => { release = resolve; });
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const work = runRuntime("route", [...routed(home, vault), "--mode", "skill"], { cwd: vault, releases: { async list() { started(); await held; return []; }, async stage() {} } });
  await inFlight;
  try {
    const result = spawnSync(process.execPath, ["dist/maintenance.cjs", "setup", "--home", home, "--source", PACKAGE_ROOT, "--apply"], { encoding: "utf8", timeout: 20_000 });
    assert.notEqual(result.status, 0); assert.match(result.stderr, /busy/);
    assert.equal(fs.existsSync(instruction), false);
  } finally { release(); await work; }
});
test("Claude native reads and skills observe local state without starting maintenance", async (t) => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const { copyFixture } = await import("./helpers.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  cli(home, "setup", "--source", PACKAGE_ROOT, "--apply");
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  let lookups = 0;
  const ports = { cwd: vault, releases: { async list() { lookups++; return []; }, async stage() {} } };
  const invoke = (tool_name: string, tool_input: unknown) => runRuntime("hook", ["--home", home, "--runtime", "claude"], { ...ports, hookInput: { hook_event_name: "PreToolUse", cwd: vault, tool_name, tool_input } }) as Promise<any>;
  assert.deepEqual(await invoke("Read", { file_path: path.join(home, "unrelated.md") }), {});
  assert.equal(lookups, 0);
  const external = path.join(home, "outside.md"); fs.writeFileSync(external, "Synthetic outside note");
  const link = path.join(vault, "outside.md"); fs.symlinkSync(external, link);
  assert.deepEqual(await invoke("Read", { file_path: link }), {});
  assert.equal(lookups, 0);
  const result = await invoke("Read", { file_path: path.join(vault, "INDEX.md") });
  assert.equal(lookups, 0);
  assert.equal(result.hookSpecificOutput.hookEventName, "PreToolUse");
  assert.match(result.hookSpecificOutput.additionalContext, /"vault"/);
  assert.equal(result.hookSpecificOutput.permissionDecision, undefined); // Keep normal runtime permissions.
  await invoke("Read", { file_path: path.join(vault, "INDEX.md") });
  assert.equal(lookups, 0);
  assert.deepEqual(await invoke("Bash", { command: "cat INDEX.md" }), {});
  const settings = JSON.parse(fs.readFileSync(path.join(home, ".claude/settings.json"), "utf8"));
  assert.ok(settings.hooks.PreToolUse.some((group: { matcher: string }) => group.matcher === "Read|Skill"));
  const standalone = await runRuntime("hook", ["--home", home, "--runtime", "claude"], { ...ports, hookInput: { hook_event_name: "PreToolUse", cwd: home, tool_name: "Skill", tool_input: { skill: "audit-knowledge-vault" } } }) as any;
  assert.equal(JSON.parse(standalone.hookSpecificOutput.additionalContext).vault.status, "not-applicable");
  assert.equal(JSON.parse((await invoke("Skill", { skill: "audit-knowledge-vault", args: "/explicit-other-vault" })).hookSpecificOutput.additionalContext).vault.status, "not-applicable");
  assert.equal(lookups, 0);
  assert.deepEqual(await invoke("Skill", { skill: "unrelated-skill" }), {});
  fs.writeFileSync(path.join(vault, "KNOWLEDGE_VAULT.md"), "invalid contract");
  assert.equal((await invoke("Read", { file_path: path.join(vault, "INDEX.md") })).hookSpecificOutput.permissionDecision, "deny");
});
test("missing Git on the runtime tool PATH reports the dependency rather than a lock conflict", (t) => {
  const vault = fs.realpathSync(temporaryDirectory(t));
  const result = spawnSync(process.execPath, ["--import", "tsx", "--input-type=module", "-e", `import { withVaultLock } from './src/knowledge-loom/vault-lock.ts'; await withVaultLock(process.argv[1], async () => {});`, vault], { cwd: PACKAGE_ROOT, env: { ...process.env, PATH: "" }, encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Git executable unavailable.*PATH/);
});

test("a queued route rejects a concurrent installation and pauses on unresolved lock contention", async t => {
  const { runRuntime } = await import("../src/maintenance/runtime.ts");
  const { maintain } = await import("../src/maintenance/maintenance.ts");
  const { withVaultLock } = await import("../src/knowledge-loom/vault-lock.ts");
  const home = fs.realpathSync(temporaryDirectory(t));
  const cwd = copyFixture("single-proactive", path.join(home, "vault"));
  const { copyBundle } = await import("../src/maintenance/bundle.ts");
  const { version } = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, "package.json"), "utf8")) as { version: string };
  const source = copyReleaseFixture(path.join(home, "source"), "0.10.1");
  cli(home, "setup", "--source", source, "--apply");
  const args = routed(home, cwd);
  let start!: () => void, finish!: () => void;
  const started = new Promise<void>(resolve => { start = resolve; });
  const hold = new Promise<void>(resolve => { finish = resolve; });
  const ports = { cwd, releases: {
    async list() { start(); await hold; return [{ version, published: true, prerelease: false, revision: "a".repeat(40) }]; },
    async stage(_: unknown, target: string) { copyBundle(PACKAGE_ROOT, target); },
  } };
  const owner = maintain({ command: "use", home }, ports);
  await started;
  const waiting = runRuntime("route", args, ports);
  finish();
  assert.equal((await owner).status, "updated");
  assert.equal((await waiting as any).vault.status, "governance-required");
  const renewed = routed(home, cwd);
  const held = await withVaultLock(path.join(home, ".local/share/knowledge-loom/lock.git"), async () => {
    const result = await runRuntime("route", renewed, ports) as any;
    assert.equal(result.release.status, "busy");
    assert.equal(result.vault.status, "maintenance-paused");
    assert.equal((await runRuntime("route", ["--home", home], ports) as any).release.status, "read-only");
  });
  assert.ok(held.acquired);
  assert.equal((await runRuntime("route", routed(home, cwd), ports) as any).vault.status, "not-enabled");
});
