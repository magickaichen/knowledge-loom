import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { zipSync } from "fflate";
import { build } from "esbuild";
import { PACKAGE_ROOT, temporaryDirectory, copyReleaseFixture, copyFixture, routed } from "./helpers.ts";
import { maintain } from "../src/maintenance/maintenance.ts";
import { beginConfiguration } from "../src/maintenance/configuration.ts";
import { runRuntime } from "../src/maintenance/runtime.ts";
import { SKILLS, fingerprint } from "../src/maintenance/bundle.ts";

const runner = path.join(PACKAGE_ROOT, "managed/maintenance.cjs");
function fixture(t: TestContext) {
  const home = fs.realpathSync(temporaryDirectory(t));
  const root = path.join(home, ".local/share/knowledge-loom");
  const entry = path.join(root, "maintenance.cjs");
  const current = () => fs.realpathSync(path.join(root, "current"));
  const env = { ...process.env, HOME: home, CODEX_HOME: path.join(home, ".codex"), CLAUDE_CONFIG_DIR: path.join(home, ".claude") };
  const call = (...args: string[]) => spawnSync(process.execPath, [...args, "--home", home], { env, cwd: home, encoding: "utf8", timeout: 30000 });
  const setup = (...args: string[]) => {
    const result = call(runner, "setup", "--source", PACKAGE_ROOT, "--apply", ...args);
    assert.equal(result.status, 0, result.stderr);
  };
  return { home, root, entry, current, env, call, setup };
}

function publish(home: string, next: boolean) {
  const revision = "d".repeat(40);
  const files: Record<string, Buffer> = {};
  const tree = [];
  const pkg = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, "package.json"), "utf8"));
  const version = next ? "9.0.0" : pkg.version;
  for (const file of ["package.json", ...["skills", "managed"].flatMap(dir =>
    fs.readdirSync(path.join(PACKAGE_ROOT, dir), { recursive: true, encoding: "utf8" }).map(name => dir + "/" + name))]) {
    const source = path.join(PACKAGE_ROOT, file);
    if (!fs.statSync(source).isFile()) continue;
    let bytes = fs.readFileSync(source);
    if (next && file === "package.json") bytes = Buffer.from(JSON.stringify({ ...pkg, version }));
    if (next && file.endsWith("SKILL.md")) bytes = Buffer.from(bytes + "\nSynthetic next generation");
    if (next && file.endsWith(".cjs")) bytes = Buffer.from(bytes.toString().replace("Start locally with", "New routing. Start locally with"));
    files[`knowledge-loom-${revision}/${file}`] = bytes;
    tree.push({ path: file, type: "blob", mode: file.endsWith(".mjs") ? "100755" : "100644", sha: createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex") });
  }
  fs.writeFileSync(path.join(home, "candidate.zip"), zipSync(files));
  const stub = path.join(home, "fetch.cjs");
  fs.writeFileSync(stub, `
const fs = require("node:fs");
global.fetch = async url => {
  fs.appendFileSync(__dirname+"/requests", url+"\\n");
  if (url.endsWith("/releases?per_page=100&page=1")) return Response.json([{tag_name:"v${version}",published_at:"2026",draft:false,prerelease:false}]);
  if (url.endsWith("/git/ref/tags/v${version}")) return Response.json({object:{type:"commit",sha:"${revision}"}});
  if (url.endsWith("/git/commits/${revision}")) return Response.json({sha:"${revision}",tree:{sha:"${revision}"}});
  if (url.endsWith("/git/trees/${revision}?recursive=1")) return Response.json(${JSON.stringify({ sha: revision, tree, truncated: false })});
  if (url.endsWith("/zip/${revision}")) return new Response(fs.readFileSync(__dirname+"/candidate.zip"));
  throw Error(url);
};`);
  return stub;
}

test("published 0.11.0 rejects the shipping archive, then explicit setup migrates both clients", async t => {
  const base = "539ebbb7189833f4c8fea7bae142af0570ea3236";
  if (spawnSync("git", ["cat-file", "-e", base]).status !== 0) return t.skip("requires published v0.11.0 commit in local Git history");
  const { home, root, entry, current, call, setup } = fixture(t);
  const source = path.join(home, "base");
  fs.mkdirSync(source);
  const archive = spawnSync("git", ["archive", base, "src", "skills", "package.json", "tsconfig.json"], { maxBuffer: 16000000 });
  assert.equal(archive.status, 0);
  assert.equal(spawnSync("tar", ["-xf", "-"], { cwd: source, input: archive.stdout }).status, 0);
  const old = path.join(source, "maintenance.cjs");
  fs.symlinkSync(path.join(PACKAGE_ROOT, "node_modules"), path.join(source, "node_modules"));
  await build({ absWorkingDir: source, preserveSymlinks: true, entryPoints: ["src/maintenance/runner.ts"], outfile: old, bundle: true, platform: "node", format: "cjs", target: "node20" });
  const install = call(old, "setup", "--source", source, "--apply");
  assert.equal(install.status, 0, install.stderr);
  const previous = current();
  const oldTree = fingerprint(previous);
  const result = call("-r", publish(home, false), entry, "use");
  assert.equal(result.status, 1);
  assert.match(result.stdout, /governed\/contract-schema/);
  assert.equal(current(), previous);
  assert.equal(fingerprint(previous), oldTree);
  setup("--migrate", "--supervised");
  assert.notEqual(current(), previous);
  assert.deepEqual(fs.readFileSync(path.join(current(), "managed/maintenance.cjs")), fs.readFileSync(runner));
  assert.equal(fs.existsSync(path.join(root, "configuring")), false);
  for (const runtime of ["codex", "claude"]) {
    const observed = call(entry, "route", "--runtime", runtime, "--mode", "skill");
    assert.equal(observed.status, 0, observed.stderr);
    assert.equal(JSON.parse(observed.stdout).skillRoot, path.join(current(), "skills"));
  }
});

test("a full session defers activation, then offline use switches the prepared release including both hooks", async t => {
  const { home, entry, current, env, call, setup } = fixture(t);
  setup("--supervised");
  const old = current();
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const previous = routed(home, vault);
  const child = spawn(process.execPath, [entry, "session", "--", process.execPath, "-e", "console.log('ready');process.stdin.resume()"], { env, cwd: home });
  t.after(() => { child.stdin.end(); });
  await once(child.stdout, "data");
  const prepared = call("-r", publish(home, true), entry, "use");
  assert.equal(prepared.status, 0, prepared.stderr);
  assert.equal(JSON.parse(prepared.stdout).status, "prepared", prepared.stdout);
  assert.equal(current(), old);
  const done = once(child, "close");
  child.stdin.end();
  await done;
  const stub = path.join(home, "offline.cjs");
  fs.writeFileSync(stub, "global.fetch=()=>{throw Error('offline')}");
  const result = call("-r", stub, entry, "use");
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(JSON.parse(result.stdout).activation, "unverified");
  assert.notEqual(current(), old);
  await assert.rejects(runRuntime("route", previous, { cwd: vault }), /installed release changed/);
  for (const name of SKILLS) {
    assert.match(fs.readFileSync(path.join(current(), "skills", name, "SKILL.md"), "utf8"), /Synthetic next/);
    assert.doesNotMatch(fs.readFileSync(path.join(old, "skills", name, "SKILL.md"), "utf8"), /Synthetic next/);
    for (const directory of [".agents", ".claude"]) assert.equal(fs.realpathSync(path.join(home, directory, "skills", name)), path.join(current(), "skills", name));
  }
  for (const runtime of ["codex", "claude"]) {
    const settings = runtime === "codex" ? ".codex/hooks.json" : ".claude/settings.json";
    const command = JSON.parse(fs.readFileSync(path.join(home, settings), "utf8")).hooks.SessionStart[0].hooks[0].command;
    const hook = spawnSync("/bin/sh", ["-c", command], { input: JSON.stringify({ hook_event_name: "SessionStart", cwd: home }), encoding: "utf8", cwd: home, env });
    assert.equal(hook.status, 0, hook.stderr);
    assert.match(JSON.parse(hook.stdout).hookSpecificOutput.additionalContext, /New routing/);
    const route = JSON.parse(call(entry, "route", "--runtime", runtime, "--mode", "skill", "--loaded-version", "0.11.0").stdout);
    assert.equal(route.release.loadedVersion, "0.11.0");
    assert.match(route.routing, /New routing/);
  }
});

test("an edit between comparison and exchange remains available and blocks replay", async t => {
  const { home } = fixture(t);
  const file = path.join(home, "config");
  fs.writeFileSync(file, "before");
  const change = { path: file, before: "before", after: "after" };
  const apply = beginConfiguration(home, [change], false);
  await assert.rejects(apply(() => fs.writeFileSync(file, "user edit")), /configuration changed/);
  const intent = JSON.parse(fs.readFileSync(path.join(home, "configuring"), "utf8")).intents[0];
  assert.equal(fs.readFileSync(intent.original, "utf8"), "user edit");
  assert.throws(() => beginConfiguration(home, [{ ...change, before: "after" }], false), /configuration changed/);
});

test("both status paths and local routes leave interrupted maintenance untouched", t => {
  const { home, root, entry, call, setup } = fixture(t);
  setup("--runtime", "codex");
  assert.equal(fs.existsSync(path.join(home, ".claude")), false);
  const file = path.join(root, "state.json");
  const state = JSON.parse(fs.readFileSync(file, "utf8"));
  const stub = path.join(home, "offline.cjs");
  fs.writeFileSync(stub, "global.fetch=()=>{require('fs').writeFileSync(__dirname+'/sent','');throw Error('unexpected request')}");
  const snapshot = () => fs.readdirSync(home, { recursive: true, encoding: "utf8" }).sort().map(name => {
    const target = path.join(home, name);
    const stat = fs.lstatSync(target, { bigint: true });
    return [name, stat.ctimeNs, stat.mtimeNs, stat.isFile() ? createHash("sha256").update(fs.readFileSync(target)).digest("hex") : null];
  });
  for (const pending of [undefined, state]) {
    fs.writeFileSync(file, JSON.stringify({ ...state, attempt: 123, pending }));
    const before = snapshot();
    for (const args of [["runtime-status"], ["status"], ["route", "--mode", "skill", "--operation", "read-only"]]) {
      const result = call("-r", stub, entry, ...args);
      assert.equal(result.status, pending ? 1 : 0, result.stderr);
      assert.deepEqual(snapshot(), before);
    }
  }
});

test("second runtime failure gates the first until exact recovery", t => {
  const { home, root, entry, call, setup } = fixture(t);
  const fail = path.join(home, "fail.cjs");
  fs.writeFileSync(fail, `const fs=require("node:fs"),write=fs.writeFileSync;
fs.writeFileSync=(file,...args)=>{if(file===__dirname+"/.claude/CLAUDE.md") throw Error("injected failure");return write(file,...args)}`);
  const interrupted = call("-r", fail, runner, "setup", "--source", PACKAGE_ROOT, "--apply");
  assert.match(interrupted.stderr, /injected failure/);
  assert.ok(fs.existsSync(path.join(home, ".codex/hooks.json")));
  assert.ok(fs.existsSync(path.join(root, "configuring")));
  assert.equal(call(entry, "route", "--mode", "skill").status, 1);
  setup();
  assert.equal(call(entry, "runtime-status").status, 0);
  const result = call("-r", publish(home, true), entry, "use");
  assert.equal(JSON.parse(result.stdout).status, "prepared");
});

test("a reader arriving during staging prevents the switch and stale governance cannot survive a pin rollback", async t => {
  const { home, current, entry, env, setup } = fixture(t);
  setup("--supervised", "--runtime", "claude");
  assert.equal(fs.existsSync(path.join(home, ".codex")), false);
  const old = current();
  const version = JSON.parse(fs.readFileSync(path.join(old, "package.json"), "utf8")).version;
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const original = routed(home, vault, "claude");
  let release!: () => Promise<unknown>;
  const ports = { releases: {
    async list() { return ["9.0.0", version].map(version => ({ version, revision: "b".repeat(40), published: true, prerelease: false })); },
    async stage(candidate: { version: string }, target: string) {
      copyReleaseFixture(target, candidate.version);
      if (candidate.version === version) {
        fs.cpSync(old, target, { recursive: true });
        return;
      }
      const child = spawn(process.execPath, [entry, "session", "--", process.execPath, "-e", "console.log('ready');process.stdin.resume()"], { env, cwd: home });
      t.after(() => { child.stdin.end(); });
      await once(child.stdout, "data");
      release = async () => { const closed = once(child, "close"); child.stdin.end(); await closed; };
    },
  } };
  assert.equal((await maintain({ command: "use", home }, ports)).status, "prepared");
  assert.equal(current(), old);
  await release();
  assert.equal((await maintain({ command: "use", home }, ports)).status, "updated");
  const rolled = await maintain({ command: "use", home, pin: version }, ports);
  assert.equal(rolled.status, "updated");
  assert.equal(rolled.installedVersion, version);
  assert.notEqual(current(), old);
  assert.equal(fingerprint(current()), fingerprint(old));
  await assert.rejects(runRuntime("route", original, { cwd: vault }), /installed release changed/);
});

test("registration drift and disabled clients pause before transport, explicit setup deduplicates only owned commands", async t => {
  const { home, current, setup } = fixture(t);
  setup("--supervised");
  const old = current();
  const settings = path.join(home, ".claude/settings.json");
  const original = fs.readFileSync(settings, "utf8");
  let queries = 0;
  for (const change of ["disabled", "matcher", "duplicate", "path", "permission"]) {
    const config = JSON.parse(original);
    const groups = config.hooks.PreToolUse;
    if (change === "disabled") config.disableAllHooks = true;
    if (change === "matcher") groups[0].matcher = "Read|Skill|Edit";
    if (change === "duplicate") groups.push(groups[0]);
    if (change === "path") groups[0].hooks[0].command = groups[0].hooks[0].command.replace(process.execPath, "/old/node");
    const text = JSON.stringify(config, null, 2) + "\n";
    fs.writeFileSync(settings, text);
    if (change === "permission") fs.chmodSync(settings, 0o400);
    const result = await maintain({ command: "use", home }, { releases: { async list() { queries++; return []; }, async stage() {} } });
    assert.equal(result.status, "failed", change);
    assert.equal(queries, 0);
    assert.equal(current(), old);
    assert.equal(fs.readFileSync(settings, "utf8"), text);
    fs.chmodSync(settings, 0o600);
  }
  const config = JSON.parse(original);
  config.hooks.PreToolUse.push(config.hooks.PreToolUse[0]);
  fs.writeFileSync(settings, JSON.stringify(config).replace(process.execPath, "/old/node"));
  setup("--supervised", "--migrate");
  assert.equal(fs.readFileSync(settings, "utf8"), original);
});

test("same layout with incompatible interface never runs candidate code", async t => {
  const { home, current, setup } = fixture(t);
  setup("--supervised");
  const old = current();
  const marker = path.join(home, "executed");
  const result = await maintain({ command: "use", home }, { releases: {
    async list() { return [{ version: "9.0.0", revision: "a".repeat(40), published: true, prerelease: false }]; },
    async stage(candidate, target) {
      copyReleaseFixture(target, candidate.version);
      fs.writeFileSync(path.join(target, "managed/interface.json"), '{"launcher":2}');
      fs.writeFileSync(path.join(target, "managed/maintenance.cjs"), `require("node:fs").writeFileSync(${JSON.stringify(marker)},"ran")`);
    },
  } });
  assert.match(result.recovery?.error ?? "", /interface/);
  assert.equal(fs.existsSync(marker), false);
  assert.equal(current(), old);
});

test("project overrides and an owner replacement during staging preserve the previous release", async t => {
  const { home, entry, current, setup } = fixture(t);
  setup("--supervised");
  const previous = current();
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  const override = path.join(vault, ".claude/settings.local.json");
  fs.mkdirSync(path.dirname(override));
  fs.writeFileSync(override, '{"disableAllHooks":true}');
  await assert.rejects(runRuntime("route", routed(home, vault), { cwd: vault }), /project override/);
  assert.equal(fs.readFileSync(override, "utf8"), '{"disableAllHooks":true}');
  const result = await maintain({ command: "use", home }, { releases: {
    async list() { return [{ version: "9.0.0", revision: "d".repeat(40), published: true, prerelease: false }]; },
    async stage(candidate, target) {
      copyReleaseFixture(target, candidate.version);
      fs.writeFileSync(entry, "// concurrent replacement");
    },
  } });
  assert.equal(result.status, "failed");
  assert.equal(current(), previous);
  assert.equal(fs.readFileSync(entry, "utf8"), "// concurrent replacement");
});

test("the next scheduled use switches an unattended single client after a verified lookup", t => {
  const { home, entry, current, setup, call } = fixture(t);
  setup("--runtime", "codex", "--supervised");
  const previous = current();
  const stub = publish(home, true);
  const zip = path.join(home, "candidate.zip");
  const before = fs.readFileSync(zip);
  const result = call("-r", stub, entry, "use");
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.notEqual(current(), previous);
  assert.equal(fs.existsSync(path.join(home, ".claude")), false);
  assert.match(fs.readFileSync(path.join(current(), "managed/maintenance.cjs"), "utf8"), /New routing/);
  assert.deepEqual(fs.readFileSync(zip), before);
  assert.equal(fs.readFileSync(path.join(home, "requests"), "utf8").trim().split("\n").length, 5);
});

test("a changed archive cannot run or become current even with matching version and layout", t => {
  const { home, entry, current, setup, call } = fixture(t);
  setup("--supervised");
  const old = current();
  const stub = publish(home, true);
  const source = fs.readFileSync(stub, "utf8");
  fs.writeFileSync(stub, source.replace(/("path":"managed\/maintenance.cjs"[^}]*"sha":")[a-f0-9]+/, "$1invalid"));
  const result = call("-r", stub, entry, "use");
  assert.equal(result.status, 1);
  assert.match(result.stdout, /integrity mismatch: managed\/maintenance.cjs/);
  assert.equal(current(), old);
  assert.equal(JSON.parse(call(entry, "status").stdout).installedVersion, JSON.parse(fs.readFileSync(path.join(old, "package.json"), "utf8")).version);
});
