import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

export const RUNNER = "managed/maintenance.cjs";
export const INTERFACE = "managed/interface.json";
export const ABI = "loom/1";
export const launcher = `"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const command = process.argv[2];
const readOnly = process.argv[3] === "--read-only";
const client = readOnly ? 5 : 4;
const { spawnSync } = require("node:child_process");
let fd;
if (command === "session" || command === "route" || command === "hook" || command === "runtime-status" || command === "status") {
  fd = fs.openSync(root, "r");
  const lock = spawnSync("python3", ["-I", "-B", "-c", "import fcntl;fcntl.flock(3,fcntl.LOCK_SH|fcntl.LOCK_NB)"], {stdio:["ignore","ignore","ignore",fd],timeout:5000});
  if (lock.status !== 0) throw new Error("Installation busy or flock unavailable. Retry after maintenance.");
  if (command === "session") {
    if (process.argv[client - 1] !== "--" || !process.argv[client]) throw new Error("session [--read-only] -- CLIENT [ARGS...]");
  }
}
const state = JSON.parse(fs.readFileSync(path.join(root, "state.json"), "utf8"));
const bundle = fs.realpathSync(path.join(root, "current"));
const active = state.pending?.bundle === bundle ? state.pending : state;
const file = path.join(bundle, "managed/maintenance.cjs");
if (path.dirname(bundle) !== path.join(root, "bundles") || fs.realpathSync(file) !== file ||
    !fs.lstatSync(file).isFile() || (fs.lstatSync(file).mode & 0o022) ||
    (state.pending && command !== "use" && command !== "setup") || state.adopting || fs.existsSync(path.join(root, "configuring")) || active.bundle !== bundle ||
    require("node:crypto").createHash("sha256").update(fs.readFileSync(file)).digest("hex") !== active.runnerHash)
  throw new Error("Installation incomplete or changed. Resume setup from a verified release.");
if (command === "session") {
  const home = path.resolve(root, "../../..");
  if (fs.realpathSync(require("node:os").homedir()) !== home) throw new Error("Session HOME differs from installation");
  const check = spawnSync(process.execPath, [file, "runtime-status", "--home", home], {encoding:"utf8",timeout:10000});
  if (check.status || !check.stdout || JSON.parse(check.stdout).status !== "configured") throw new Error("Session paused. Check runtime-status and resume setup.");
  const result = spawnSync(process.argv[client], process.argv.slice(client + 1), {stdio:["inherit","inherit","inherit",fd]});
  fs.closeSync(fd);
  process.exitCode = result.status ?? 1;
  if (result.status === 0 && !readOnly && state.supervised && state.bindingsHash && JSON.parse(check.stdout).automaticMaintenance === true) {
    try {
      if (require("node:crypto").createHash("sha256").update(fs.readFileSync(file)).digest("hex") !== active.runnerHash) throw new Error("runner changed");
      const job = spawnSync(process.execPath, [file, "use", "--home", home, "--after-session", state.bindingsHash], {encoding:"utf8"});
      if (job.status !== 0) console.error("Maintenance deferred:", job.stderr || job.stdout || job.error);
    } catch (error) { console.error("Maintenance deferred:", error.message); }
  }
} else require(file);
`;

export function digest(file: string): string {
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.nlink !== 1 || (info.mode & 0o022) || info.uid !== process.getuid?.()) throw new Error(`expected regular file: ${file}`);
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

export function probe(bundle: string, home?: string): string {
  const file = path.join(bundle, RUNNER);
  const hash = digest(file);
  if (digest(path.join(bundle, INTERFACE)) !== "8f196329cb5b2da6c9634b1321499baa92edec34ad234fe49da1d551e7b0a857") throw new Error("incompatible managed interface; explicit migration required");
  const result = spawnSync(process.execPath, [file, "--probe", ...(home ? [home] : [])], { encoding: "utf8", timeout: 10000 });
  if (result.status !== 0 || result.stdout.trim() !== ABI) throw new Error("incompatible managed protocol or routing: " + result.stderr);
  return hash;
}
