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
import { transport } from "../src/maintenance/github.ts";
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

function publish(home: string, next: boolean, defect?: "missing" | "mode" | "patch", directory = PACKAGE_ROOT) {
  const revision = "d".repeat(40);
  const files: Record<string, Buffer> = {};
  const tree = [];
  const pkg = JSON.parse(fs.readFileSync(path.join(directory, "package.json"), "utf8"));
  const version = defect === "patch" ? "0.12.5" : next ? "9.0.0" : pkg.version;
  for (const file of ["package.json", ...["skills", "managed"].flatMap(dir =>
    fs.readdirSync(path.join(directory, dir), { recursive: true, encoding: "utf8" }).map(name => dir + "/" + name))]) {
    const source = path.join(directory, file);
    if (!fs.statSync(source).isFile() || (defect === "missing" && file.endsWith("/synchronization.md"))) continue;
    let bytes = fs.readFileSync(source);
    if (next && file === "package.json") bytes = Buffer.from(JSON.stringify({ ...pkg, version }));
    if (next && defect !== "patch" && file.endsWith("SKILL.md")) bytes = Buffer.from(bytes + "\nSynthetic next generation");
    if (next && file.endsWith(".cjs")) bytes = Buffer.from(bytes.toString().replace("Start locally with", "New routing. Start locally with"));
    files[`knowledge-loom-${revision}/${file}`] = bytes;
    tree.push({ path: file, type: "blob", mode: defect !== "mode" && file.endsWith(".mjs") ? "100755" : "100644", sha: createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex") });
  }
  fs.writeFileSync(path.join(home, "candidate.zip"), zipSync(files));
  const stub = path.join(home, "fetch.cjs");
  fs.writeFileSync(stub, `
const fs = require("node:fs");
function metadata(url) {
  if (url.endsWith("/releases?per_page=100&page=1")) return [{tag_name:"v${version}",published_at:"2026",draft:false,prerelease:false}];
  if (url.endsWith("/git/ref/tags/v${version}")) return {object:{type:"commit",sha:"${revision}"}};
  if (url.endsWith("/git/commits/${revision}")) return {sha:"${revision}",tree:{sha:"${revision}"}};
  if (url.endsWith("/git/trees/${revision}?recursive=1")) return ${JSON.stringify({ sha: revision, tree, truncated: false })};
  throw Error(url);
}
global.fetch = async url => {
  fs.appendFileSync(__dirname+"/requests", url+"\\n");
  if (url.endsWith("/zip/${revision}")) return new Response(fs.readFileSync(__dirname+"/candidate.zip"));
  return Response.json(metadata(url));
};`);
  return stub;
}

function simulateGh(home: string, stub: string, mode: string, version = "0.12.5") {
  fs.mkdirSync(path.join(home, ".config/gh"), { recursive: true });
  if (mode !== "missing") fs.writeFileSync(path.join(home, ".config/gh/hosts.yml"), "", { mode: 0o600 });
  if (mode === "permissions") fs.chmodSync(path.join(home, ".config/gh/hosts.yml"), 0o666);
  fs.appendFileSync(stub, `
const mode = ${JSON.stringify(mode)};
const assert = require("node:assert/strict");
require("node:os").userInfo = () => ({ homedir: __dirname });
const binary = "/usr/bin/gh";
for (const name of ["existsSync","realpathSync","statSync","lstatSync"]) {
  const original = fs[name];
  fs[name] = (file,...args) => {
    if (typeof file !== "string" || !file.endsWith("/bin/gh")) return original(file,...args);
    if (mode === "absent" || file !== binary) return undefined;
    if (name === "realpathSync") return file;
    return {uid:0,mode:0o755,isFile:()=>true,isDirectory:()=>false};
  };
}
const child = require("node:child_process"), spawnGh = child.spawnSync;
child.spawnSync = (file,args,opts) => {
  if (file === "/usr/bin/curl") return {status:mode === "unsupported" ? 2 : 0};
  if (file !== binary && !String(args[3]).includes("termios.FIONREAD")) return spawnGh(file,args,opts);
  assert.equal(opts.cwd, "/");
  assert.equal(opts.env.GH_CONFIG_DIR, __dirname + "/.config/gh");
  assert.equal(opts.env.GH_PROMPT_DISABLED, "1");
  assert.equal(opts.env.PATH, "/usr/bin:/bin");
  for (const key of ["NODE_OPTIONS","GH_TOKEN","GH_HOST","HTTPS_PROXY","GH_DEBUG"]) assert.equal(opts.env[key], undefined);
  assert.deepEqual(opts.stdio, ["ignore","pipe","ignore"]);
  if (file === binary) {
    assert.deepEqual(args,["config","get","user","--host","github.com"]);
    fs.appendFileSync(__dirname+"/gh-log","auth\\n");
    return {status:mode === "failure" ? 1 : 0,stdout:"fixture"};
  }
  assert.deepEqual(args.slice(0,3), ["-I","-B","-c"]);
  assert.equal(args[4],binary);
  assert.equal(args[5],"fixture");
  assert.equal(opts.maxBuffer, 32*1024*1024);
  const endpoint = args[6];
  fs.appendFileSync(__dirname+"/gh-log","api "+endpoint+"\\n");
  if (mode === "changed") return {status:2};
  if (mode === "timeout") return {status:null,error:Error("ETIMEDOUT secret-marker")};
  if (mode === "network" || mode === "limit") return {status:1,stderr:"secret-marker",stdout:mode === "limit" ? "HTTP 403" : "offline"};
  if (mode === "invalid") return {status:0,stdout:"secret-marker"};
  const base = "https://api.github.com/repos/magickaichen/knowledge-loom/";
  const revision = "d".repeat(40), tag = "e".repeat(40);
  const page = "releases?per_page=100&page=";
  if (mode === "pageFailure" && endpoint === page+"2") return {status:1,stderr:"secret-marker"};
  const value = endpoint === "git/tags/"+tag ? {url:base+"git/tags/"+tag,object:{type:"commit",sha:revision}} :
    metadata(base+(endpoint === page+"2" ? page+"1" : endpoint));
  if (Array.isArray(value)) {
    value[0].url = base+"releases/1";
    if (endpoint === page+"1" && ["paged","pageFailure"].includes(mode)) {
      return {status:0,stdout:JSON.stringify(Array(100).fill({...value[0],draft:true}))};
    }
  } else if (endpoint.startsWith("git/ref/")) {
    value.object = {type:"tag",sha:tag};
    value.url = mode === "origin" ? "https://example.org/git/refs/tags/v0.12.5" : base+"git/refs/tags/v${version}";
  } else if (endpoint === "git/commits/"+revision) value.url = base+"git/commits/"+revision;
  else if (endpoint === "git/trees/"+revision+"?recursive=1") value.url = base+"git/trees/"+revision;
  if (mode === "bad" && Array.isArray(value.tree)) value.tree[0].sha = "0".repeat(40);
  return {status:0,stdout:JSON.stringify(value)};
};
const request = global.fetch;
global.fetch = async (url,options) => {
  assert.equal(options.redirect,"error");
  assert.deepEqual(Object.keys(options.headers),["Accept"]);
  if (url.startsWith("https://codeload.github.com/magickaichen/knowledge-loom/zip/") || ["absent","missing"].includes(mode)) return request(url);
  fs.writeFileSync(__dirname+"/anonymous","403");
  return new Response(null,{status:403});
};
require("node:module").syncBuiltinESMExports();
`);
}

test("release checks select gh once and keep authenticated failures out of the public fallback", t => {
  for (const mode of ["success", "paged", "pageFailure", "permissions", "unsupported", "changed", "absent", "missing", "failure", "network", "timeout", "limit", "invalid", "origin", "bad"]) {
    const { home, entry, setup, current, call, env } = fixture(t);
    setup("--supervised", "--github-metadata");
    const previous = current();
    const stub = publish(home, true, "patch");
    simulateGh(home, stub, mode);
    Object.assign(env, { GH_TOKEN: "synthetic", GH_CONFIG_DIR: home, GH_HOST: "example.org", GH_DEBUG: "api" });
    const result = call("-r", stub, entry, "use", "--pin", "0.12.5");
    const success = ["success", "paged", "absent", "missing"].includes(mode);
    const report = JSON.parse(result.stdout);
    assert.equal(report.status, success ? "updated" : "failed", mode + result.stdout);
    assert.equal(current() === previous, !success);
    assert.equal(fs.existsSync(path.join(home, "anonymous")), false);
    assert.doesNotMatch(result.stdout + result.stderr, /secret-marker|synthetic/);
    const log = path.join(home, "gh-log");
    if (["absent","missing","permissions","unsupported"].includes(mode)) assert.ok(!fs.existsSync(log));
    else {
      const calls = fs.readFileSync(log, "utf8");
      assert.equal(calls.match(/^auth/gm)?.length, 1);
      if (mode === "paged" || mode === "pageFailure") {
        assert.match(calls, /releases[?]per_page=100&page=2/);
        assert.equal(calls.match(/^api /gm)?.length, mode === "paged" ? 6 : 2);
      }
      if (mode === "success") assert.equal(calls.match(/^api /gm)?.length, 5);
    }
    if (mode === "bad" || mode === "origin") assert.equal(report.recovery.paused, true);
    if (mode === "timeout") assert.equal(report.recovery.paused, false);
  }
});

test("the credential pipe rejects redirects before passing any response body to Loom", () => {
  const script = String.raw`
import os, subprocess as sp, sys
from io import BytesIO
from unittest.mock import patch
class Fixture:
    def __enter__(self): return self
    def __exit__(self, *args): pass
    def poll(self): return 0
def run(args, **opts):
    assert args == ["fixture-gh", "auth", "token", "--hostname", "github.com", "--user", "fixture"]
    os.write(opts["stdout"], b"fixture-only\n")
def curl(args, **opts):
    assert args[:2] == ["/usr/bin/curl", "-q"]
    assert "--location" not in args and "-L" not in args
    assert args[args.index("--max-redirs")+1] == "0"
    assert args[-1] == "https://api.github.com/repositories/1313505044/releases?per_page=100&page=1"
    assert os.read(opts["stdin"], 64) == b"fixture-only\n"
    result = Fixture()
    result.stdout = BytesIO(b"HTTP/2 302\r\nLocation: /end\r\n\r\nfixture-only")
    return result
sys.argv = ["test", "fixture-gh", "fixture", "releases?per_page=100&page=1"]
with patch.object(sp, "check_output", return_value=b"fixture"), patch.object(sp, "run", run), patch.object(sp, "Popen", curl):
    exec(sys.stdin.read())
`;
  const result = spawnSync("python3", ["-I", "-B", "-c", script], { input: transport, encoding: "utf8", timeout: 5000 });
  assert.equal(result.status, 4, result.stderr);
  assert.equal(result.stdout + result.stderr, "");
});

test("GitHub metadata needs a separate installation grant and setup can revoke it", t => {
  const { home, root, entry, call, setup, current } = fixture(t);
  const enabled = () => JSON.parse(call(entry, "runtime-status").stdout).githubMetadata;
  const preview = call(runner, "setup", "--source", PACKAGE_ROOT, "--supervised", "--github-metadata");
  const proposal = JSON.parse(preview.stdout);
  assert.equal(proposal.githubMetadata, true);
  assert.match(proposal.githubPermission, /manual checks and due checks on governed, non-read-only routes/);
  assert.match(proposal.githubPermission, /Native background checks and supervised session exit checks each require separate enablement/);
  setup("--supervised");
  assert.equal(enabled(), false);
  const stub = publish(home, true, "patch");
  simulateGh(home, stub, "success");
  const original = current();
  const denied = call("-r", stub, entry, "use");
  assert.match(denied.stdout, /HTTP 403/);
  assert.equal(current(), original);
  assert.ok(!fs.existsSync(path.join(home, "gh-log")));
  setup("--supervised", "--github-metadata");
  assert.equal(enabled(), true);
  const active = JSON.parse(call(entry, "runtime-status").stdout);
  assert.equal(active.nativeMaintenance, false);
  assert.equal(active.automaticMaintenance, false);
  const receipt = path.join(root, "runtimes.json");
  const before = fs.readFileSync(receipt);
  setup("--supervised");
  assert.equal(enabled(), false);
  const revoked = fs.readFileSync(receipt);
  fs.writeFileSync(receipt, before);
  const tampered = call("-r", stub, entry, "use");
  assert.match(tampered.stdout, /runtime ownership changed/);
  fs.writeFileSync(receipt, revoked);
  fs.appendFileSync(stub, "\nDate.now = () => " + (JSON.parse(tampered.stdout).recovery.retryAt + 1) + ";");
  assert.match(call("-r", stub, entry, "use").stdout, /HTTP 403/);
  assert.ok(!fs.existsSync(path.join(home, "gh-log")));
  assert.equal(current(), original);
});

function compatiblePatch(home: string, installedSource: string) {
  const patch = path.join(home, "compatible-patch");
  fs.cpSync(path.join(installedSource, "skills"), path.join(patch, "skills"), { recursive: true });
  fs.cpSync(path.join(PACKAGE_ROOT, "managed"), path.join(patch, "managed"), { recursive: true });
  fs.writeFileSync(path.join(patch, "package.json"), JSON.stringify({ version: "0.12.3" }));
  return patch;
}

test("native 0.12.1 pins 0.12.2, unpins anonymously and uses gh on the next due startup", async t => {
  const { home, entry, root, env, call, current } = fixture(t);
  const sources: string[] = [];
  for (const commit of ["394be836434ce4baf47f73095b1e0d9ce25e4e73", "a2c8cc9becf5c2af365ed3f8cb87155f7216be49"]) {
    if (spawnSync("git", ["cat-file", "-e", commit]).status !== 0) return t.skip("requires published 0.12.1 and 0.12.2 history");
    const dir = path.join(home, commit);
    fs.mkdirSync(dir);
    const archive = spawnSync("git", ["archive", commit, "managed", "skills", "package.json"], { maxBuffer: 16000000 });
    assert.equal(archive.status, 0);
    assert.equal(spawnSync("tar", ["-xf", "-"], { cwd: dir, input: archive.stdout }).status, 0);
    sources.push(dir);
  }
  const first = sources[0]!;
  const stub = publish(home, false, undefined, sources[1]!);
  const idle = `
const cp = require("node:child_process"), run = cp.spawnSync;
cp.spawnSync = (file,...args) => file === "/bin/ps" ? {status:0, stderr:"", stdout:process.pid+" node node"} : run(file,...args);
require("node:module").syncBuiltinESMExports();
`;
  fs.appendFileSync(stub, idle);
  const install = call("-r", stub, path.join(first, "managed/maintenance.cjs"), "setup", "--source", first, "--native-maintain", "--apply");
  assert.equal(install.status, 0, install.stderr);
  const launcher = fs.readFileSync(entry);
  const state = () => JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8"));
  const trigger = async (done: () => boolean) => {
    const hook = spawnSync(process.execPath, [entry, "hook", "--runtime", "claude"], {
      env: { ...env, NODE_OPTIONS: "--require=" + stub }, cwd: home, encoding: "utf8",
      input: JSON.stringify({ hook_event_name: "SessionStart", cwd: home }),
    });
    assert.equal(hook.status, 0, hook.stderr);
    for (let i = 0; i < 150 && !done(); i++) await new Promise(resolve => setTimeout(resolve, 100));
    assert.ok(done());
  };
  const activate = async (pin: string, version: string) => {
    const result = call("-r", stub, entry, "use", "--pin", pin);
    assert.equal(JSON.parse(result.stdout).status, "prepared", result.stdout);
    await trigger(() => state().installedVersion === version && !state().pending);
    assert.deepEqual(fs.readFileSync(entry), launcher);
  };
  await activate("0.12.2", "0.12.2");
  assert.equal(state().pin, "0.12.2");
  const patch = compatiblePatch(home, sources[1]!);
  publish(home, false, undefined, patch);
  simulateGh(home, stub, "success", "0.12.3");
  fs.appendFileSync(stub, idle);
  const denied = call("-r", stub, entry, "use", "--pin", "none");
  assert.match(denied.stdout, /HTTP 403/);
  assert.equal(state().pin, undefined);
  assert.equal(state().installedVersion, "0.12.2");
  assert.ok(!fs.existsSync(path.join(home, "gh-log")));
  publish(home, false, undefined, patch);
  fs.appendFileSync(stub, idle + "\nDate.now = () => " + (state().recovery.retryAt + 1) + ";");
  await activate("none", "0.12.3");
  assert.deepEqual(fs.readFileSync(path.join(current(), "managed/maintenance.cjs")), fs.readFileSync(runner));
  const consent = call("-r", stub, runner, "setup", "--source", patch, "--native-maintain", "--github-metadata", "--apply");
  assert.equal(consent.status, 0, consent.stderr);
  const checked = state().lastCheck;
  simulateGh(home, stub, "success", "0.12.3");
  fs.appendFileSync(stub, "\nDate.now = () => " + (checked + 8 * 86400000) + ";");
  await trigger(() => state().lastCheck > checked);
  assert.equal(fs.readFileSync(path.join(home, "gh-log"), "utf8").match(/^api /gm)?.length, 5);
  publish(home, false, undefined, sources[1]!);
  simulateGh(home, stub, "success", "0.12.2");
  fs.appendFileSync(stub, idle + "\nDate.now = () => " + (checked + 9 * 86400000) + ";");
  await activate("0.12.2", "0.12.2");
});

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
  fs.writeFileSync(settings, JSON.stringify(config));
  setup("--supervised", "--migrate");
  assert.equal(fs.readFileSync(settings, "utf8"), original);
});

test("explicit migration reconciles a recorded Node path and its duplicate hook", t => {
  const { home, setup, env } = fixture(t);
  const previous = path.join(home, "old-node");
  fs.copyFileSync(process.execPath, previous, fs.constants.COPYFILE_FICLONE);
  const install = spawnSync(previous, [runner, "setup", "--source", PACKAGE_ROOT, "--apply"], { cwd: home, env, encoding: "utf8" });
  assert.equal(install.status, 0, install.stderr);
  const settings = path.join(home, ".claude/settings.json");
  const config = JSON.parse(fs.readFileSync(settings, "utf8"));
  assert.ok(config.hooks.SessionStart[0].hooks[0].command.includes(previous));
  config.hooks.SessionStart.push(config.hooks.SessionStart[0]);
  fs.writeFileSync(settings, JSON.stringify(config));
  fs.unlinkSync(previous);
  const review = spawnSync(process.execPath, [runner, "setup", "--source", PACKAGE_ROOT, "--migrate"], { cwd: home, env, encoding: "utf8" });
  assert.equal(review.status, 0, review.stderr);
  setup("--migrate", "--review", JSON.parse(review.stdout).hookReview.hash);
  const updated = JSON.parse(fs.readFileSync(settings, "utf8"));
  assert.equal(updated.hooks.SessionStart.length, 1);
  assert.ok(updated.hooks.SessionStart[0].hooks[0].command.includes(process.execPath));
  assert.ok(!fs.readFileSync(path.join(home, ".claude/CLAUDE.md"), "utf8").includes(previous));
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

function hostSessions(t: TestContext) {
  const keys = ["CODEX_THREAD_ID", "CODEX_SESSION_ID", "CLAUDE_CODE_SESSION_ID", "CLAUDECODE"];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  return (runtime?: string) => {
    for (const key of keys) delete process.env[key];
    if (runtime) process.env[runtime === "codex" ? "CODEX_THREAD_ID" : "CLAUDE_CODE_SESSION_ID"] = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
  };
}

test("only an explicit peer runtime accepts inert project preferences", async t => {
  const { home, entry, env, setup, current } = fixture(t);
  setup();
  const cwd = copyFixture("single-proactive", path.join(home, "vault"));
  const setHost = hostSessions(t);
  const local = path.join(cwd, ".claude/settings.local.json");
  fs.mkdirSync(path.dirname(local));
  const peer = "codex";
  const owner = "claude";
  for (const contents of [
    '{"permissions":{"allow":["Bash(echo fixture)","Read(./notes/*)","WebSearch","Skill(example)","Agent(example)","WebFetch(domain:example.com)","mcp__example__list_items"]}}',
    '{}',
    '{ "language": "Japanese" }\n',
  ]) {
    fs.writeFileSync(local, contents);
    const args = ["--home", home, "--runtime", peer];
    setHost();
    await assert.rejects(runRuntime("route", args, { cwd }), /override/);
    setHost(owner);
    await assert.rejects(runRuntime("route", args, { cwd }), /override/);
    setHost(peer);
    process.env.CLAUDE_CODE_SESSION_ID = "conflict";
    await assert.rejects(runRuntime("route", args, { cwd }), /override/);
    setHost(peer);
    await assert.rejects(runRuntime("hook", args, { hookInput: { cwd, hook_event_name: "SessionStart", session_id: "conflict" } }), /override/);
    for (const mode of ["project", "skill"]) {
      const result = await runRuntime("route", [...args, "--mode", mode, "--operation", "read-only"], { cwd });
      assert.match(JSON.stringify(result), /"status":"not-enabled"/);
    }
    for (const hook_event_name of ["SessionStart", "UserPromptSubmit"]) {
      await runRuntime("hook", args, { cwd: home, hookInput: { cwd, hook_event_name } });
    }
    for (const operation of ["access", "sync"]) {
      await assert.rejects(runRuntime("route", [...args, "--operation", operation], { cwd }), /requires a selected vault and --session/);
      await assert.rejects(runRuntime("route", [...args, "--operation", operation, "--session", peer + "/" + path.basename(current()) + "/test"], { cwd }), /stale --governed/);
    }
    for (const command of ["runtime-status", "route"]) {
      await runRuntime(command, args, { cwd });
      for (const flags of [[], ["--runtime", owner], ["--runtime", peer, "--session", owner + "/test"]]) {
        await assert.rejects(runRuntime(command, ["--home", home, ...flags], { cwd }), /override/);
      }
      await assert.rejects(runRuntime(command, ["--home", home, "--runtime", "unknown"], { cwd }), /runtime must/);
    }
    const session = spawnSync(process.execPath, [entry, "session", "--read-only", "--", process.execPath, "-v"], { cwd, env, encoding: "utf8" });
    assert.match(session.stderr, /Session paused/);
    assert.equal(fs.readFileSync(local, "utf8"), contents);
    fs.unlinkSync(local);
  }
});

test("Codex peer settings require intact bindings, skill files and links at every entry", async t => {
  const { home, root, current, setup } = fixture(t);
  setup();
  hostSessions(t)("codex");
  const cwd = copyFixture("single-proactive", path.join(home, "vault"));
  fs.mkdirSync(path.join(cwd, ".claude"));
  fs.writeFileSync(path.join(cwd, ".claude/settings.local.json"), '{"permissions":{"allow":["Read"]}}');
  const args = ["--home", home, "--runtime", "codex"];
  const entries = [
    () => runRuntime("runtime-status", args, { cwd }),
    ...["skill", "project"].map(mode => () => runRuntime("route", [...args, "--mode", mode], { cwd })),
    ...["SessionStart", "UserPromptSubmit"].map(hook_event_name => () =>
      runRuntime("hook", args, { hookInput: { cwd, hook_event_name } })),
  ];
  for (const invoke of entries) await invoke();
  const state = path.join(root, "state.json");
  const before = fs.readFileSync(state, "utf8");
  for (const bindingsHash of [undefined, "wrong"]) {
    fs.writeFileSync(state, JSON.stringify({ ...JSON.parse(before), bindingsHash }));
    for (const invoke of entries) await assert.rejects(invoke(), /ownership changed/);
  }
  fs.writeFileSync(state, before);
  const skill = path.join(current(), "skills", SKILLS[0], "SKILL.md");
  const original = fs.readFileSync(skill);
  fs.appendFileSync(skill, "changed");
  for (const invoke of entries) await assert.rejects(invoke(), /local modification/);
  fs.writeFileSync(skill, original);
  const link = path.join(home, ".agents/skills", SKILLS[0]);
  fs.unlinkSync(link);
  fs.symlinkSync(path.dirname(skill), link);
  for (const invoke of entries) await assert.rejects(invoke(), /local modification/);
});

test("Claude rejects empty and comment-only project config", async t => {
  const { home, setup } = fixture(t);
  setup();
  hostSessions(t)("claude");
  const cwd = path.join(home, "project");
  fs.mkdirSync(path.join(cwd, ".codex"), { recursive: true });
  for (const text of ["", "# no settings\n"]) {
    fs.writeFileSync(path.join(cwd, ".codex/config.toml"), text);
    for (const command of ["route", "runtime-status", "hook"]) {
      await assert.rejects(runRuntime(command, ["--home", home, "--runtime", "claude"], {
        cwd, hookInput: { cwd, hook_event_name: "SessionStart" },
      }), /project override/);
    }
  }
});

test("governed peer access and sync cannot activate a shared release", async t => {
  const { home, entry, env, current, setup } = fixture(t);
  setup("--supervised");
  hostSessions(t)("codex");
  const before = current();
  const cwd = copyFixture("single-proactive", path.join(home, "vault"));
  fs.mkdirSync(path.join(cwd, ".claude"));
  fs.writeFileSync(path.join(cwd, ".claude/settings.local.json"), '{"permissions":{"allow":["Bash(touch sentinel)"]}}');
  const releases = {
    async list() { return [{ version: "9.0.0", revision: "a".repeat(40), published: true, prerelease: false }]; },
    async stage(candidate: { version: string }, target: string) { copyReleaseFixture(target, candidate.version); },
  };
  for (const operation of ["access", "sync"]) {
    const result = await runRuntime("route", routed(home, cwd, "codex", operation), { cwd, releases });
    assert.match(JSON.stringify(result), /"status":"prepared"/);
    assert.match(JSON.stringify(result), /"status":"not-enabled"/);
    assert.equal(current(), before);
  }
  const use = spawnSync(process.execPath, [entry, "use"], { cwd, env, encoding: "utf8" });
  assert.match(use.stderr, /project override/);
  assert.equal(fs.existsSync(path.join(cwd, "sentinel")), false);
});

test("peer preferences never mask project conflicts or escape Git boundaries", async t => {
  const { home, setup } = fixture(t);
  setup("--runtime", "codex");
  hostSessions(t)("codex");
  const project = path.join(home, "project");
  const cwd = path.join(project, "child");
  const file = path.join(project, ".claude/settings.local.json");
  fs.mkdirSync(cwd, { recursive: true });
  fs.mkdirSync(path.dirname(file));
  fs.mkdirSync(path.join(project, ".git"));
  const args = ["--home", home, "--runtime", "codex"];
  const route = (...flags: string[]) => runRuntime("route", [...args, ...flags], { cwd });
  for (const contents of [
    "", "{", "[]", '{"language":"English","language":"English"}', '{"language":true}',
    '{"unknown":1}', '{"language":"English","permissions":{"allow":["Read"]}}',
    '{"permissions":{"ask":["Read(INDEX.md)"]}}', '{"permissions":{"allow":["Unknown(*)"]}}',
    '{"permissions":{"allow":[],"allow":[]}}', '{"permissions":{"allow":[],"deny":[]}}',
    ...["BashExtra","Bash()","Bash( )","Bash(x)(y)","Bash(x","Bash(x) ","WebSearch(foo)","WebFetch(foo)",
      "Skill()", "Agent()", "mcp__extra", "mcp__*__tool", "mcp__server__", "mcp__server__tool(foo)"].map(rule =>
      JSON.stringify({ permissions: { allow: [rule] } })),
    '{"permissions":{"allow":[]},"hooks":{}}',
    '{"permissions":{"deny":["Read(INDEX.md)"]}}', '{"hooks":{"SessionStart":[]}}',
    '{"enabledPlugins":{}}', '{"env":{"TOKEN":"private"}}', " ".repeat(16384) + "{}",
  ]) {
    fs.writeFileSync(file, contents);
    for (const op of ["read-only", "access", "sync"]) {
      await assert.rejects(route("--operation", op), { message: /^unverified project override \([a-z ]+\); review [^\n]+settings\.local\.json$/ });
    }
  }
  fs.writeFileSync(file, "{}");
  await assert.rejects(runRuntime("runtime-status", ["--home", home, "--runtime", "claude"], { cwd }), /ownership/);
  await assert.rejects(runRuntime("route", ["--home", home, "--runtime", "claude"], { cwd }), /outside/);
  for (const relative of [".claude/settings.json", ".codex/hooks.json", ".codex/config.toml",
    ...[".agents", ".codex", ".claude"].map(folder => folder + "/skills/" + SKILLS[0])]) {
    const conflict = path.join(project, relative);
    fs.mkdirSync(path.dirname(conflict), { recursive: true });
    fs.writeFileSync(conflict, "{}");
    await assert.rejects(route(), /override/);
    fs.unlinkSync(conflict);
  }
  fs.chmodSync(file, 0o666);
  await assert.rejects(route(), /unsafe file/);
  fs.chmodSync(file, 0o600);
  const target = path.join(project, "target");
  fs.linkSync(file, target);
  await assert.rejects(route(), /unsafe file/);
  fs.unlinkSync(file);
  fs.symlinkSync(target, file);
  await assert.rejects(route(), /unsafe file/);
  fs.unlinkSync(target);
  await assert.rejects(route(), /unsafe file/);
  fs.unlinkSync(file);
  fs.mkdirSync(file);
  await assert.rejects(route(), /unsafe file/);
  fs.mkdirSync(path.join(cwd, ".git"));
  await route();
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

for (const defect of ["missing", "mode"] as const) test("reject coherent ZIP and Git tree with " + defect + " defect", t => {
  const { setup, entry, call, current, home } = fixture(t);
  setup("--supervised");
  const old = current();
  const result = call("-r", publish(home, true, defect), entry, "use");
  assert.equal(result.status, 1);
  assert.match(result.stdout, defect === "mode" ? /mode/ : /synchronization/);
  assert.equal(current(), old);
});

test("reject custom wrappers even on explicit migration", t => {
  const { setup, home, call } = fixture(t);
  setup();
  for (const name of ["settings.json", "CLAUDE.md"]) {
    const file = path.join(home, ".claude", name);
    const original = fs.readFileSync(file, "utf8");
    const edit = original.replace(process.execPath, "/opt/custom-wrapper");
    fs.writeFileSync(file, edit);
    assert.equal(call(runner, "setup", "--apply", "--source", PACKAGE_ROOT, "--migrate").status, 1);
    assert.equal(fs.readFileSync(file, "utf8"), edit);
    fs.writeFileSync(file, original);
  }
});

test("a second Claude plugin owner blocks activation and session entry", t => {
  const { setup, entry, call, current, home, env } = fixture(t);
  setup();
  const old = current();
  const stub = publish(home, true);
  assert.equal(JSON.parse(call("-r", stub, entry, "use").stdout).status, "prepared");
  setup("--supervised");
  const file = path.join(home, ".claude/settings.json");
  const edit = JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), enabledPlugins: { "knowledge-loom@local": true } }, null, 2) + "\n";
  fs.writeFileSync(file, edit);
  assert.equal(call(entry, "runtime-status").status, 1);
  assert.equal(spawnSync(process.execPath, [entry, "session", "--", process.execPath, "-v"], { cwd: home, env }).status, 1);
  assert.equal(call("-r", stub, entry, "use").status, 1);
  assert.equal(current(), old);
  assert.equal(fs.readFileSync(file, "utf8"), edit);
});

test("disabled dotted and inline Codex settings prevent registration", t => {
  const { home, call } = fixture(t);
  fs.mkdirSync(path.join(home, ".codex"));
  for (const line of ["features.hooks = false", 'features . "hooks" = false', "features = { hooks = false }"]) {
    fs.writeFileSync(path.join(home, ".codex/config.toml"), line);
    assert.match(call(runner, "setup", "--source", PACKAGE_ROOT, "--apply").stderr, /disabled/);
  }
});

test("check a changed working directory at observation and hook delivery", async t => {
  const { home, setup } = fixture(t);
  setup();
  const cwd = path.join(home, "project");
  fs.mkdirSync(path.join(cwd, ".claude"), { recursive: true });
  fs.writeFileSync(path.join(cwd, ".claude/settings.local.json"), "{}");
  const args = ["--home", home, "--runtime", "claude"];
  await assert.rejects(runRuntime("route", [...args, "--operation", "read-only"], { cwd }), /override/);
  for (const hook_event_name of ["SessionStart", "UserPromptSubmit"]) {
    await assert.rejects(runRuntime("hook", args, { cwd: home, hookInput: { cwd, hook_event_name } }), /override/);
  }
  const result = await runRuntime("hook", args, { cwd: home, hookInput: { cwd, hook_event_name: "PreToolUse", tool_name: "Skill", tool_input: { skill: SKILLS[0] } } });
  assert.match(JSON.stringify(result), /"permissionDecision":"deny"/);
});

test("only opted-in successful sessions trigger maintenance, with offline backoff and revocation", t => {
  const { setup, home, call, entry, current, env, root } = fixture(t);
  assert.match(call(runner, "setup", "--auto-maintain").stderr, /requires --supervised/);
  setup("--supervised");
  const old = current();
  const stub = publish(home, true);
  const trace = path.join(home, "requests");
  const session = (code: string, ...flags: string[]) => spawnSync(process.execPath, [entry, "session", ...flags, "--", process.execPath, "-e", code], {
    env: { ...env, NODE_OPTIONS: "--require=" + stub }, cwd: home, encoding: "utf8",
  });
  assert.equal(session("").status, 0);
  assert.equal(fs.existsSync(trace), false);
  setup("--supervised", "--auto-maintain");
  const receipt = JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8")).bindingsHash;
  const snapshot = () => fs.readdirSync(root, { recursive: true, encoding: "utf8" }).map(file => [file, fs.lstatSync(path.join(root, file), { bigint: true }).ctimeNs]);
  const before = snapshot();
  assert.equal(session("", "--read-only").status, 0);
  assert.equal(session("process.exit(23)").status, 23);
  assert.equal(session("process.kill(process.pid, 'SIGTERM')").status, 1);
  assert.deepEqual(snapshot(), before);
  assert.equal(fs.existsSync(trace), false);
  setup("--supervised");
  assert.equal(session("").status, 0);
  assert.match(call("-r", stub, path.join(old, "managed/maintenance.cjs"), "use", "--after-session", receipt).stderr, /authorization changed/);
  assert.equal(fs.existsSync(trace), false);
  setup("--supervised", "--auto-maintain");
  fs.appendFileSync(stub, '\nglobal.fetch=()=>{fs.appendFileSync(__dirname+"/requests","x");throw Error("offline")};');
  const result = session("console.log('client')");
  assert.equal(result.status, 0);
  assert.equal(result.stdout, "client\n");
  assert.match(result.stderr, /offline/);
  assert.match(session("").stderr, /backoff/);
  assert.equal(fs.readFileSync(trace, "utf8"), "x");
  assert.equal(current(), old);
});

test("a reader admitted during automatic discovery defers switching until the last successful exit", async t => {
  const { setup, home, entry, current, env, call } = fixture(t);
  setup("--supervised", "--auto-maintain");
  const old = current();
  const stub = publish(home, true);
  fs.appendFileSync(stub, `
const transport=global.fetch;
global.fetch=async url=>{
  fs.writeFileSync(__dirname+"/started","");
  const deadline=Date.now()+15000;
  while(!fs.existsSync(__dirname+"/continue") && Date.now()<deadline) await new Promise(resolve=>setTimeout(resolve,20));
  return transport(url);
};`);
  const start = (script: string) => spawn(process.execPath, [entry, "session", "--", process.execPath, "-e", script], {
    env: { ...env, NODE_OPTIONS: "--require=" + stub }, cwd: home,
  });
  const first = once(start("").on("error", assert.fail), "close");
  const deadline = Date.now() + 15000;
  while (!fs.existsSync(path.join(home, "started"))) {
    assert.ok(Date.now() < deadline, "no discovery after session exit");
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  const reader = start("console.log('ready');process.stdin.resume()");
  t.after(() => { reader.stdin.end(); });
  const done = once(reader, "close");
  await Promise.race([once(reader.stdout, "data"), done.then(() => assert.fail("reader failed to enter"))]);
  fs.writeFileSync(path.join(home, "continue"), "");
  assert.equal((await first)[0], 0);
  assert.equal(current(), old);
  assert.equal(JSON.parse(call(entry, "status").stdout).preparedVersion, "9.0.0");
  reader.stdin.end();
  assert.equal((await done)[0], 0);
  assert.notEqual(current(), old);
  assert.equal(JSON.parse(call(entry, "status").stdout).installedVersion, "9.0.0");
  assert.equal(fs.readFileSync(path.join(home, "requests"), "utf8").trim().split("\n").length, 5);
});

test("Claude ignores unrelated tools before checking project overrides and denies relevant aliases", async t => {
  const { setup, home } = fixture(t);
  setup("--supervised", "--auto-maintain");
  hostSessions(t)("claude");
  const plain = path.join(home, "plain");
  const vault = copyFixture("single-proactive", path.join(home, "vault"));
  for (const cwd of [plain, vault]) {
    fs.mkdirSync(path.join(cwd, ".codex"), { recursive: true });
  }
  const ordinary = path.join(plain, "ordinary.txt");
  fs.writeFileSync(ordinary, "sample");
  fs.symlinkSync(ordinary, path.join(vault, "out"));
  fs.symlinkSync(path.join(vault, "INDEX.md"), path.join(plain, "in"));
  const invoke = (cwd: string, tool_name: string, tool_input: Record<string, string>) =>
    runRuntime("hook", ["--home", home, "--runtime", "claude"], {
      cwd: home, hookInput: { hook_event_name: "PreToolUse", cwd, tool_name, tool_input },
    });
  assert.deepEqual(await invoke(plain, "Read", { file_path: ordinary }), {});
  assert.deepEqual(await invoke(vault, "Read", { file_path: "out" }), {});
  for (const skill of ["unrelated-skill", "use-knowledge-vault-extra"]) assert.deepEqual(await invoke(plain, "Skill", { skill }), {});
  assert.match(JSON.stringify(await invoke(vault, "Read", { file_path: "INDEX.md" })), /additionalContext/);
  assert.match(JSON.stringify(await invoke(plain, "Skill", { skill: SKILLS[0]! })), /additionalContext/);
  for (const cwd of [plain, vault]) fs.writeFileSync(path.join(cwd, ".codex/config.toml"), "# unrelated project config\n");
  for (const skill of SKILLS) assert.match(JSON.stringify(await invoke(plain, "Skill", { skill })), /"permissionDecision":"deny"/);
  for (const file_path of ["INDEX.md", path.join(plain, "in")]) {
    assert.match(JSON.stringify(await invoke(vault, "Read", { file_path })), /"permissionDecision":"deny"/);
  }
});

test("simultaneous successful exits recognize only a verified peer switch", async t => {
  const { setup, home, root, entry, current, call, env } = fixture(t);
  setup("--supervised", "--auto-maintain");
  const previous = current();
  const receipt = JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8")).bindingsHash;
  const stub = publish(home, true);
  const sessions = [1, 2].map(() => {
    const child = spawn(process.execPath, [entry, "session", "--", process.execPath, "-e", "console.log('ready');process.stdin.resume()"], {
      cwd: home, env: { ...env, NODE_OPTIONS: "--require=" + stub },
    });
    let errors = "";
    child.stderr.on("data", data => { errors += data; });
    t.after(() => { child.stdin.end(); });
    return { child, ready: once(child.stdout, "data"), done: once(child, "close"), errors: () => errors };
  });
  await Promise.all(sessions.map(session => session.ready));
  for (const session of sessions) session.child.stdin.end();
  for (const session of sessions) {
    assert.equal((await session.done)[0], 0);
    assert.equal(session.errors(), "");
  }
  assert.notEqual(current(), previous);
  const replay = (bundle: string) => call("-r", stub, path.join(bundle, "managed/maintenance.cjs"), "use", "--after-session", receipt);
  assert.equal(JSON.parse(replay(previous).stdout).status, "already-updated");
  assert.match(replay(PACKAGE_ROOT).stderr, /without a matching completed update/);
  const settings = path.join(home, ".claude/settings.json");
  const config = JSON.parse(fs.readFileSync(settings, "utf8"));
  fs.writeFileSync(settings, JSON.stringify({ ...config, enabledPlugins: { "knowledge-loom@test": true } }));
  assert.match(replay(previous).stderr, /plugin ownership/);
  assert.equal(fs.readFileSync(path.join(home, "requests"), "utf8").trim().split("\n").length, 5);
});

test("published 0.12.0 drift recovers through the new installer without moving command decisions", t => {
  const { home, entry, call, current } = fixture(t);
  const base = "37a5907d8807524397f365e1f4173d54c8b28cf1";
  if (spawnSync("git", ["cat-file", "-e", base]).status !== 0) return t.skip("requires v0.12.0 history");
  const source = path.join(home, "release");
  fs.mkdirSync(source);
  const archive = spawnSync("git", ["archive", base], { maxBuffer: 16000000 });
  assert.equal(spawnSync("tar", ["-xf", "-"], { cwd: source, input: archive.stdout }).status, 0);
  const old = path.join(source, "managed/maintenance.cjs");
  assert.equal(call(old, "setup", "--source", source, "--apply").status, 0);
  const original = current();
  const toml = path.join(home, ".codex/config.toml");
  const codex = path.join(home, ".codex/hooks.json");
  const claude = path.join(home, ".claude/settings.json");
  const group = (command: string, matcher?: string) => ({ matcher, hooks: [{ type: "command", command }] });
  const routes = (success: boolean) => {
    for (const runtime of ["codex", "claude"]) for (const mode of ["skill", "project"]) {
      const result = call(entry, "route", "--runtime", runtime, "--mode", mode, "--operation", "read-only");
      assert.equal(result.status, success ? 0 : 1, result.stderr);
    }
  };
  fs.writeFileSync(toml, "# unrelated preference\n");
  routes(false);
  fs.writeFileSync(toml, "");
  const settings = JSON.parse(fs.readFileSync(claude, "utf8"));
  const initial = JSON.stringify(settings, null, 2) + "\n";
  for (const event of ["SessionStart", "PreToolUse", "UserPromptSubmit"]) {
    settings.hooks[event].push(group("true"));
    fs.writeFileSync(claude, JSON.stringify(settings, null, 2) + "\n");
    routes(false);
    settings.hooks[event].pop();
    fs.writeFileSync(claude, initial);
  }
  const config = JSON.parse(fs.readFileSync(codex, "utf8"));
  config.hooks.SessionStart.push(group("true"));
  fs.writeFileSync(codex, JSON.stringify(config));
  const decision = '[hooks.state."' + codex + ':session_start:1:0"]\nenabled=false\n';
  fs.writeFileSync(toml, decision);
  settings.hooks.PreToolUse.push(group("true", "Bash"), group("true", "*"));
  fs.writeFileSync(claude, JSON.stringify(settings));
  const before = [codex, claude, toml].map(file => fs.readFileSync(file, "utf8"));
  const patch = compatiblePatch(home, source);
  const args = ["setup", "--source", patch, "--migrate"];
  const review = JSON.parse(call(runner, ...args).stdout).hookReview;
  assert.equal(review.decisions[0].command, "true");
  assert.equal(call(runner, ...args, "--apply").status, 1);
  assert.equal(current(), original);
  const protocols = SKILLS.map(name => path.join(patch, "skills", name, "references/protocol.md"));
  const previousText = fs.readFileSync(protocols[0]!);
  for (const file of protocols) fs.copyFileSync(path.join(PACKAGE_ROOT, "references/protocol.md"), file);
  const changed = call(runner, ...args, "--apply", "--review", review.hash);
  assert.equal(changed.status, 1);
  assert.match(changed.stderr, /legacy recovery requires identical skills/);
  assert.equal(current(), original);
  for (const file of protocols) fs.writeFileSync(file, previousText);
  const folder = path.join(original, "skills/use-knowledge-vault/references");
  const mode = fs.statSync(folder).mode & 0o777;
  fs.chmodSync(folder, 0o700);
  const refused = call(runner, ...args, "--apply", "--review", review.hash);
  assert.match(refused.stderr, /directory permissions/);
  assert.equal(current(), original);
  assert.ok(!fs.existsSync(path.join(path.dirname(entry), "configuring")));
  fs.chmodSync(folder, mode);
  const applied = call(runner, ...args, "--apply", "--review", review.hash);
  assert.equal(applied.status, 0, applied.stderr);
  assert.notEqual(current(), original);
  assert.deepEqual([codex, claude, toml].map(file => fs.readFileSync(file, "utf8")), before);
  fs.writeFileSync(toml, 'model="sample"\n' + decision + '[hooks.state."other:session_start:1:0"]\nenabled=true\n');
  const groups = settings.hooks.PreToolUse;
  groups.splice(1, 0, groups.shift());
  fs.writeFileSync(claude, JSON.stringify({ ...settings, language: "english" }, null, 2));
  routes(true);
  groups.push(groups.splice(1, 1)[0]);
  fs.writeFileSync(claude, JSON.stringify(settings));
  routes(false);
  fs.writeFileSync(claude, before[1]!);
  config.hooks.SessionStart.reverse();
  fs.writeFileSync(codex, JSON.stringify(config));
  routes(false);
  fs.writeFileSync(codex, before[0]!);
  fs.writeFileSync(toml, decision.replace("false", "true"));
  routes(false);
  fs.writeFileSync(toml, "# no decision\n");
  routes(false);
  fs.writeFileSync(toml, decision + '[hooks.state."' + codex + ':session_start:0:0"]\ntrusted_hash="synthetic"\n');
  routes(false);
  fs.writeFileSync(toml, decision);
  routes(true);
});

test("native startup stages while busy, retries without a second event and respects revocation", async t => {
  const { home, current, entry, env, root, call } = fixture(t);
  const stub = publish(home, true, "patch");
  simulateGh(home, stub, "success");
  const busy = path.join(home, "busy");
  fs.appendFileSync(stub, `
const cp=require("node:child_process"), original=cp.spawnSync;
cp.spawnSync=(cmd,...args)=>cmd!=="/bin/ps"?original(cmd,...args):{
 status:0,stderr:"",stdout:process.pid+" node node\\n"+(fs.existsSync(__dirname+"/busy")?"42 Claude Claude --chrome-native-host\\n43 node knowledge-loom.mjs\\n":"")
};
const timers=require("node:timers/promises"),wait=timers.setTimeout;
timers.setTimeout=(ms,...args)=>wait(ms===15000?150:ms,...args);
require("node:module").syncBuiltinESMExports();
`);
  const setup = (...flags: string[]) => {
    const result = call("-r", stub, runner, "setup", "--source", PACKAGE_ROOT, "--apply", ...flags);
    assert.equal(result.status, 0, result.stderr);
  };
  const trigger = () => {
    const result = spawnSync(process.execPath, [entry, "hook", "--runtime", "claude"], {
      env: { ...env, NODE_OPTIONS: "--require=" + stub }, cwd: home, input: JSON.stringify({ hook_event_name: "SessionStart", cwd: home }), encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
  };
  const until = async (condition: () => boolean) => {
    for (let i = 0; i < 150 && !condition(); i++) await new Promise(resolve => setTimeout(resolve, 100));
    assert.ok(condition());
  };
  setup("--native-maintain", "--github-metadata");
  const previous = current();
  const state = () => JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8"));
  const pinned = JSON.parse(call(entry, "route", "--runtime", "claude", "--mode", "skill", "--operation", "read-only").stdout).skillRoot;
  const dependency = path.resolve(pinned, "../managed/maintenance.cjs");
  const originalBytes = fs.readFileSync(dependency);
  const grant = state().bindingsHash;
  fs.writeFileSync(busy, "");
  trigger();
  await until(() => !!state().prepared);
  assert.equal(current(), previous);
  setup();
  fs.unlinkSync(busy);
  await new Promise(resolve => setTimeout(resolve, 800));
  assert.equal(current(), previous);
  setup("--native-maintain", "--github-metadata");
  assert.notEqual(state().bindingsHash, grant);
  fs.writeFileSync(busy, "");
  trigger();
  await new Promise(resolve => setTimeout(resolve, 1000));
  assert.equal(current(), previous);
  fs.unlinkSync(busy);
  await until(() => state().installedVersion === "0.12.5");
  assert.notEqual(current(), previous);
  assert.deepEqual(fs.readFileSync(dependency), originalBytes);
  assert.notDeepEqual(fs.readFileSync(path.join(current(), "managed/maintenance.cjs")), originalBytes);
  assert.equal(JSON.parse(fs.readFileSync(path.join(previous, "package.json"), "utf8")).version, "0.12.4");
  assert.equal(JSON.parse(call(entry, "runtime-status").stdout).installed.installedVersion, "0.12.5");
});


test("supervised and native updates preserve restricted directories", async t => {
  for (const native of [false, true]) {
    const { home, root, current, setup, call } = fixture(t);
    const stub = publish(home, true, "patch");
    fs.appendFileSync(stub, `
const cp=require("node:child_process"),original=cp.spawnSync;
cp.spawnSync=(cmd,...args)=>cmd!=="/bin/ps"?original(cmd,...args):{status:0,stderr:"",stdout:process.pid+" node node"};
require("node:module").syncBuiltinESMExports();
`);
    if (native) assert.equal(call("-r", stub, runner, "setup", "--source", PACKAGE_ROOT, "--apply", "--native-maintain").status, 0);
    else setup("--supervised");
    const original = current();
    const folder = path.join(original, "skills/use-knowledge-vault/references");
    fs.chmodSync(folder, 0o700);
    const grant = JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8")).bindingsHash;
    const blocked = call("-r", stub, path.join(original, "managed/maintenance.cjs"), "use", ...(native ? ["--after-start", grant] : []));
    assert.match(blocked.stdout, /directory permissions/);
    assert.equal(current(), original);
    assert.equal(fs.statSync(folder).mode & 0o777, 0o700);
  }
});

function nativeFixture(t: TestContext, extra = "") {
  const f = fixture(t);
  const { home, env, root, entry, call } = f;
  const stub = publish(home, true, "patch");
  fs.appendFileSync(stub, `
const cp=require("node:child_process"), original=cp.spawnSync;
let scans=0;
cp.spawnSync=(cmd,...args)=>{
  if(cmd!=="/bin/ps")return original(cmd,...args);
  ++scans;
  if(process.argv.includes("--after-start"))fs.appendFileSync(__dirname+"/scans",".");
  return {status:0,stderr:"",stdout:process.pid+" node node\\n42 Orca Orca app-server\\n43 Claude Claude --chrome-native-host"};
};
const timers=require("node:timers/promises"), wait=timers.setTimeout;
timers.setTimeout=(ms,...args)=>wait(ms===15000?1:ms,...args);
if(process.argv.includes("--after-start"))fs.appendFileSync(__dirname+"/jobs",".");
${extra}
require("node:module").syncBuiltinESMExports();
`);
  const setup = call("-r", stub, runner, "setup", "--source", PACKAGE_ROOT, "--native-maintain", "--apply");
  assert.equal(setup.status, 0, setup.stderr);
  const snapshot = () => fs.readFileSync(path.join(root, "state.json"), "utf8");
  const state = () => JSON.parse(snapshot());
  const start = (runtime: string, wrapped = false, observe = false, cwd = home) => spawnSync(process.execPath,
    [...(wrapped ? [entry, "session", "--read-only", "--", process.execPath] : []),
      entry, "hook", "--home", home, "--runtime", runtime, ...(observe ? ["--operation", "read-only"] : [])],
    { env: { ...env, NODE_OPTIONS: "--require=" + stub }, cwd: home, timeout: 20000, encoding: "utf8",
      input: JSON.stringify({ hook_event_name: "SessionStart", cwd }) });
  const until = async (condition: () => boolean) => {
    const deadline = Date.now() + 45000;
    while (!condition()) {
      assert.ok(Date.now() < deadline, "native job did not converge");
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };
  return { ...f, state, start, snapshot, until };
}

test("native startup requests one job only without peer settings", t => {
  hostSessions(t)("codex");
  const { home, start } = nativeFixture(t, `
const spawn = cp.spawn;
cp.spawn = (cmd, args, ...rest) => {
  if (!args.includes("--after-start")) return spawn(cmd, args, ...rest);
  console.error("native job requested");
  return { on() {}, unref() {} };
};
`);
  const cwd = path.join(home, "project");
  fs.mkdirSync(path.join(cwd, ".claude"), { recursive: true });
  for (const expected of [1, 0]) {
    if (!expected) fs.writeFileSync(path.join(cwd, ".claude/settings.local.json"), '{"permissions":{"allow":["Read"]}}');
    const result = start("codex", false, false, cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).hookSpecificOutput.hookEventName, "SessionStart");
    assert.equal(result.stderr.match(/native job requested/g)?.length ?? 0, expected);
  }
});

test("both read-only clients inherit the session boundary and start no native job", async t => {
  const { home, start, snapshot } = nativeFixture(t);
  const before = snapshot();
  for (const runtime of ["codex", "claude"]) {
    const result = start(runtime, true);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).hookSpecificOutput.hookEventName, "SessionStart");
  }
  await new Promise(resolve => setTimeout(resolve, 400));
  assert.equal(snapshot(), before);
  for (const name of ["jobs", "requests"]) assert.ok(!fs.existsSync(path.join(home, name)));
});

test("a real reader holds admission beyond 240 retries and the same native job finishes after exit", async t => {
  const { home, entry, env, state, until, start } = nativeFixture(t);
  const reader = spawn(process.execPath, [entry, "session", "--read-only", "--", process.execPath,
    "-e", "console.log('ready');process.stdin.resume()"], { cwd: home, env });
  t.after(() => { reader.stdin.end(); });
  await once(reader.stdout, "data");
  const result = start("claude");
  assert.equal(result.status, 0, result.stderr);
  await until(() => (fs.statSync(path.join(home, "scans"), { throwIfNoEntry: false })?.size ?? 0) > 245);
  assert.equal(state().installedVersion, "0.12.4");
  assert.equal(state().prepared.installedVersion, "0.12.5");
  const closed = once(reader, "close");
  reader.stdin.end();
  await closed;
  await until(() => state().installedVersion === "0.12.5");
  assert.equal(fs.readFileSync(path.join(home, "jobs"), "utf8"), ".");
});

for (const phase of ["before", "after"]) test("authorized startup recovers " + phase + " native pointer exchange", async t => {
  const { home, root, current, state, snapshot, until, start, call, entry } = nativeFixture(t, `
const rename=fs.renameSync;
fs.renameSync=(a,b)=>{
  if(!b.endsWith("/current") || fs.existsSync(__dirname+"/cut"))return rename(a,b);
  if("${phase}"==="after")rename(a,b);
  fs.writeFileSync(__dirname+"/cut","");
  process.exit(87);
};
`);
  const previous = current();
  assert.equal(start("claude").status, 0);
  await until(() => fs.existsSync(path.join(home, "cut")));
  assert.equal(current() === previous, phase === "before");
  assert.ok(state().pending);
  const before = snapshot();
  assert.notEqual(start("codex", false, true).status, 0);
  assert.notEqual(call(entry, "route", "--mode", "skill", "--operation", "read-only").status, 0);
  assert.equal(snapshot(), before);
  const resumed = start(phase === "before" ? "claude" : "codex");
  assert.equal(resumed.status, 0, resumed.stderr);
  await until(() => state().installedVersion === "0.12.5" && !state().pending);
  assert.equal(state().nativePending, undefined);
  assert.equal(fs.realpathSync(path.join(root, "current")), state().bundle);
  assert.equal(call(entry, "runtime-status").status, 0);
});

test("alternating admission only discards the unregistered setup copy", t => {
  const base = "37a5907d8807524397f365e1f4173d54c8b28cf1";
  if (spawnSync("git", ["cat-file", "-e", base]).status !== 0) return t.skip("requires v0.12.0 history");
  const { home, root, current, call } = fixture(t);
  const source = path.join(home, "old");
  fs.mkdirSync(source);
  const archive = spawnSync("git", ["archive", base], { maxBuffer: 16000000 });
  assert.equal(spawnSync("tar", ["-xf", "-"], { cwd: source, input: archive.stdout }).status, 0);
  assert.equal(call(path.join(source, "managed/maintenance.cjs"), "setup", "--source", source, "--apply").status, 0);
  const previous = current();
  const args = ["setup", "--source", compatiblePatch(home, source), "--migrate", "--wait-idle"];
  const hash = JSON.parse(call(runner, ...args).stdout).hookReview.hash;
  const stub = path.join(home, "alternate.cjs");
  fs.writeFileSync(stub, `
const cp=require("node:child_process"),original=cp.spawnSync;
let n=0;
cp.spawnSync=(cmd,...args)=>cmd!=="/bin/ps"?original(cmd,...args):{
  status:0,stderr:"",stdout:process.pid+" node node\\n42 Orca Orca app-server\\n"+(++n<=6 && n%2===0?"43 node knowledge-loom.mjs":"")
};
const timers=require("node:timers/promises"), wait=timers.setTimeout;
timers.setTimeout=(ms,...args)=>wait(ms===15000?1:ms,...args);
require("node:module").syncBuiltinESMExports();
`);
  const result = call("-r", stub, runner, ...args, "--review", hash, "--apply");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr.match(/Waiting for an idle/g)?.length, 3);
  assert.notEqual(previous, current());
  assert.deepEqual(fs.readdirSync(path.join(root, "bundles")).sort(), [path.basename(previous), path.basename(current())].sort());
});

test("only explicit idle setup upgrades the published 0.12.3 skills to the reviewed protocol", t => {
  const base = "2cfb0b68ff1f64a1c25f937aad0f5ab739630690";
  if (spawnSync("git", ["cat-file", "-e", base]).status !== 0) return t.skip("requires published 0.12.3 history");
  const { home, entry, current, call } = fixture(t);
  const source = path.join(home, "previous");
  fs.mkdirSync(source);
  const archive = spawnSync("git", ["archive", base, "managed", "skills", "package.json"], { maxBuffer: 16000000 });
  assert.equal(archive.status, 0);
  assert.equal(spawnSync("tar", ["-xf", "-"], { cwd: source, input: archive.stdout }).status, 0);
  const idle = path.join(home, "idle.cjs");
  fs.writeFileSync(idle, `
const cp=require("node:child_process"),run=cp.spawnSync;
cp.spawnSync=(file,...args)=>file==="/bin/ps"?{status:0,stderr:"",stdout:process.pid+" node node"}:run(file,...args);
require("node:module").syncBuiltinESMExports();`);
  const flags = ["--native-maintain", "--github-metadata", "--apply"];
  const install = call("-r", idle, path.join(source, "managed/maintenance.cjs"), "setup", "--source", source, ...flags);
  assert.equal(install.status, 0, install.stderr);
  const old = current();
  const before = fingerprint(old);
  const candidate = path.join(home, "target");
  for (const file of ["package.json", "skills", "managed"]) {
    fs.cpSync(path.join(PACKAGE_ROOT, file), path.join(candidate, file), { recursive: true });
  }
  const args = ["-r", idle, runner, "setup", "--source", candidate];
  assert.match(call(...args, ...flags).stderr, /installed release/);
  assert.match(call(...args, "--migrate", "--apply").stderr, /installed release/);
  const extra = path.join(candidate, "skills/use-knowledge-vault/extra");
  fs.writeFileSync(extra, "unexpected");
  assert.match(call(...args, "--migrate", ...flags).stderr, /unexpected skill tree/);
  assert.equal(current(), old);
  fs.unlinkSync(extra);
  const result = call(...args, "--migrate", ...flags);
  assert.equal(result.status, 0, result.stderr);
  assert.notEqual(current(), old);
  assert.equal(fingerprint(old), before);
  const status = JSON.parse(call(entry, "runtime-status").stdout);
  assert.equal(status.installed.installedVersion, "0.12.4");
  assert.equal(status.nativeMaintenance, true);
  assert.equal(status.githubMetadata, true);
  for (const name of SKILLS) assert.equal(fingerprint(path.join(current(), "skills", name)), fingerprint(path.join(candidate, "skills", name)));
});
