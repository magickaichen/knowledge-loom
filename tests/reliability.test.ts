import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { runRuntime } from "../src/maintenance/runtime.ts";
import { copyFixture, temporaryDirectory, PACKAGE_ROOT } from "./helpers.ts";

function command(cwd: string, ...args: string[]) {
  return spawnSync(process.execPath, [path.join(PACKAGE_ROOT, "skills/manage-current-focus/scripts/knowledge-loom.mjs"), ...args], { cwd, encoding: "utf8", env: { ...process.env, HOME: cwd } });
}

test("bare path and registered ID must agree before reading a contract", t => {
  const home = temporaryDirectory(t);
  const root = copyFixture("single-proactive", path.join(home, "real"));
  const collision = path.join(home, "acme-work");
  copyFixture("shared-explicit", collision);
  assert.equal(command(home, "register", "acme-work", root, "--apply").status, 0);
  assert.match(command(home, "resolve", "acme-work").stderr, /ambiguous/);
  assert.equal(command(home, "resolve", "--id", "acme-work").stdout.trim(), fs.realpathSync(root));
  assert.equal(command(home, "resolve", "./acme-work").stdout.trim(), fs.realpathSync(collision));
  fs.renameSync(collision, collision + "-old");
  fs.symlinkSync(root, collision);
  assert.equal(command(home, "resolve", "acme-work").stdout.trim(), fs.realpathSync(root));
  const file = path.join(root, "KNOWLEDGE_VAULT.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("acme-work", "other"));
  for (const args of [[], ["--id", "acme-work"], ["acme-work"]]) assert.match(command(home, "resolve", ...args).stderr, /does not match/);
});

for (const runtime of ["codex", "claude"]) test(runtime + " first route is local even when release check is due", async t => {
  const home = fs.realpathSync(temporaryDirectory(t));
  const cwd = copyFixture("single-proactive", path.join(home, "vault"));
  fs.appendFileSync(path.join(cwd, "PRIVACY.md"), "No remote operations allowed.");
  const setup = spawnSync(process.execPath, ["dist/maintenance.cjs", "setup", "--home", home, "--source", PACKAGE_ROOT, "--apply"], { encoding: "utf8" });
  assert.equal(setup.status, 0, setup.stderr);
  const before = fs.readdirSync(home, { recursive: true });
  let calls = 0;
  for (const mode of ["skill", "project"]) {
    const result = await runRuntime("route", ["--home", home, "--runtime", runtime, "--mode", mode], { cwd, releases: { async list() { calls++; return []; }, async stage() { throw Error(); } } }) as any;
    assert.equal(calls, 0);
    assert.equal(result.release.status, "read-only");
    assert.deepEqual(fs.readdirSync(home, { recursive: true }), before);
  }
});

test("focus selectors require subject and view independently", t => {
  const home = temporaryDirectory(t);
  const root = copyFixture("shared-explicit", path.join(home, "vault"));
  const focus = (...args: string[]) => command(home, "focus", root, ...args);
  assert.match(focus().stderr, /subject/);
  for (const subject of ["alex", "unknown"]) assert.match(focus("--subject", subject).stderr, /subject/);
  assert.match(focus("--subject", "shared").stdout, /Actions\/Now.md/);
  assert.match(focus("--subject", "shared", "--view", "missing").stderr, /view/);
  const file = path.join(root, "KNOWLEDGE_VAULT.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("  shared:", "  other:\n    path: INDEX.md\n    subject: alex\n    active_section: Next\n    max_active: 1\n    max_top: 2\n    require_start_here: true\n  shared:"));
  assert.match(focus("--subject", "shared").stderr, /view/);
  assert.equal(focus("--subject", "shared", "--view", "shared").status, 0);
});

test("governance evidence cannot cross roots, registries, operations, sessions or changed instructions", async t => {
  const home = fs.realpathSync(temporaryDirectory(t));
  const root = copyFixture("single-proactive", path.join(home, "vault"));
  const other = copyFixture("single-proactive", path.join(home, "other"));
  const registry = path.join(home, "custom.yaml");
  const scope = ["--registry", registry, "--session", "codex/example"];
  const evidence = command(home, "govern", root, "--operation", "access", ...scope).stdout.trim();
  const proof = ["--governed", evidence];
  assert.equal(command(home, "access", root, ...scope, ...proof).status, 0);
  for (const args of [
    ["access", root], ["sync", root, ...scope], ["access", other, ...scope],
    ["access", root, "--session", "codex/example"], ["access", root, "--registry", registry, "--session", "codex/other"],
  ]) assert.match(command(home, ...args, ...proof).stderr, /govern|session/);
  fs.appendFileSync(path.join(root, "PRIVACY.md"), "No remote access.");
  assert.match(command(home, "access", root, ...scope, ...proof).stderr, /stale/);
  await assert.rejects(runRuntime("route", ["--home", home, "--operation", "access", ...scope, ...proof], { cwd: root }), /stale/);
  assert.equal(fs.existsSync(path.join(home, ".local")), false);
});

test("the selected registry owns the combined focus audit", t => {
  const home = temporaryDirectory(t);
  const root = copyFixture("single-proactive", path.join(home, "vault"));
  const contract = path.join(root, "KNOWLEDGE_VAULT.md");
  fs.writeFileSync(contract, fs.readFileSync(contract, "utf8").replace("instruction_roots:", "content_checks:\n  adapter: example\ninstruction_roots:"));
  const defaults = path.join(home, ".config/knowledge-vault/registry.yaml");
  const custom = path.join(home, "chosen.json");
  fs.mkdirSync(path.dirname(defaults), { recursive: true });
  const marker = path.join(home, "wrong");
  for (const file of [defaults, custom]) {
    const script = file + ".cjs";
    fs.writeFileSync(script, file === defaults ? `require("node:fs").writeFileSync(${JSON.stringify(marker)}, "ran")`
      : 'console.log(JSON.stringify({status:"pass",root:process.cwd(),validationDate:"2026-09-08",findings:[]}))');
    fs.writeFileSync(file, JSON.stringify({ schema_version: 1, vaults: {}, content_check_adapters: { example: { executable: process.execPath, arguments: [script] } } }));
  }
  const call = (...args: string[]) => command(home, ...args, "--registry", custom);
  assert.equal(call("register", "acme-work", root, "--apply").status, 0);
  const selected = call("resolve", "--id", "acme-work").stdout.trim();
  assert.equal(selected, fs.realpathSync(root));
  assert.match(call("focus", selected).stdout, /current-focus.md/);
  assert.equal(call("access", selected, "--status").status, 0);
  assert.match(call("audit", selected).stdout, /content-check.example.passed/);
  assert.equal(fs.existsSync(marker), false);
});
