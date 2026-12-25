import path from "node:path";
import { admitNativeJob, admitWriter, nativeIdle } from "./admission.js";
import { setTimeout as delay } from "node:timers/promises";
import fs from "node:fs";
import os from "node:os";
import { ABI, digest } from "./owner.js";
import { runRuntime, checkProject, checkRouting } from "./runtime.js";
import { inspectRelease, maintain, type MaintenanceOptions } from "./maintenance.js";

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  if (command === "--probe") {
    if (args[0]) checkRouting(args[0]);
    console.log(ABI);
    return;
  }
  const ports = { executable: fs.readFileSync(__filename) };
  if (["setup", "route", "hook", "runtime-status"].includes(command ?? "")) {
    for (;;) {
      try {
        console.log(JSON.stringify(await runRuntime(command!, args, ports), null, 2));
        return;
      } catch (error) {
        if (command !== "setup" || (!args.includes("--native-maintain") && !args.includes("--wait-idle")) || !(error instanceof Error) ||
            !/^(native clients busy or unknown|active session;|setup busy;|installation busy;)/.test(error.message)) throw error;
        console.error("Waiting for an idle maintenance window. Cancel to defer.");
        await delay(15000);
      }
    }
  }
  if (command === "--help") {
    console.log("maintenance setup --source PATH [--home PATH] [--apply] [--migrate] [--runtime codex|claude] [--supervised [--auto-maintain] | --native-maintain] [--github-metadata] [--review HASH] [--wait-idle]\nmaintenance session [--read-only] -- CLIENT [ARGS...]\nmaintenance runtime-status [--home PATH]\nmaintenance route --runtime codex|claude --mode skill|project [--selector PATH | --id ID] [--session RUNTIME/NONCE --governed EVIDENCE] [--registry PATH] [--home PATH] [--loaded-version VERSION] [--operation access|read-only|sync] [--resolution PATH] [--advisory-assessment PATH]\nmaintenance bootstrap --source PATH --target PATH [--target PATH] [--home PATH]\nmaintenance status|use [--home PATH] [--loaded-version VERSION] [--pin VERSION|none]");
    return;
  }
  if (command !== "bootstrap" && command !== "status" && command !== "use") throw new Error("expected bootstrap, status, or use; see --help");
  const options: MaintenanceOptions = { command, home: os.homedir(), bootstrapRunner: process.argv[1]! };
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index];
    const value = args[index + 1];
    if (!value) throw new Error(`missing value: ${flag}`);
    if (flag === "--home") options.home = value;
    else if (flag === "--resume-start" && command === "use") { options.afterStart = value; options.resumeStart = true; }
    else if (flag === "--after-start" && command === "use") options.afterStart = value;
    else if (flag === "--after-session" && command === "use") options.afterSession = value;
    else if (flag === "--source") options.source = value;
    else if (flag === "--target") (options.targets ??= []).push(value);
    else if (flag === "--pin") options.pin = value;
    else if (flag === "--loaded-version") options.loadedVersion = value;
    else throw new Error(`unknown option: ${flag}`);
  }
  if (command === "status") {
    console.log(JSON.stringify(inspectRelease(options.home, options.loadedVersion, Date.now()), null, 2));
    return;
  }
  const checkScope = () => checkProject(fs.realpathSync(options.home), process.cwd());
  if (command === "use" && process.env.KNOWLEDGE_LOOM_READ_ONLY === "1") throw new Error("read-only session");
  if (command === "use") checkScope();
  const run = () => maintain(options, command === "use" ? { ...ports, checkScope } : ports);
  const root = path.join(options.home, ".local/share/knowledge-loom");
  const receipt = path.join(root, "runtimes.json");
  const background = options.afterStart !== undefined && !options.resumeStart;
  const job = background ? admitNativeJob(receipt) : undefined;
  if (background && job === undefined) return;
  try {
    let result = await run();
    // A waiting job only retries its own authorized operation. The cheap
    // checks avoid claiming the installation lock while a reader is active.
    while (background && (result.status === "busy" || result.waitingForIdle)) {
      await delay(15000);
      if (digest(receipt) !== options.afterStart) throw new Error("native authorization changed");
      if (result.waitingForIdle) {
        if (!nativeIdle()) continue;
        const fd = admitWriter(root);
        if (fd === undefined) continue;
        fs.closeSync(fd);
      }
      result = await run();
    }
    console.log(JSON.stringify(result, null, 2));
    if (["failed", "backoff", "busy", "not-bootstrapped"].includes(result.status)) process.exitCode = 1;
  } finally { if (job !== undefined) fs.closeSync(job); }
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; });
