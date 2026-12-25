import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { atomicWriteText } from "../knowledge-loom/registry.js";
import { exchangeInstallation, type TrackWriter } from "./exchange.js";

export interface Change { path: string; before: string; after: string; }
interface Intent extends Change { original: string; permission: string | null; }

export function permission(file: string): string {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.nlink !== 1 || (stat.mode & 0o022) || stat.uid !== process.getuid?.()) throw new Error("unsafe configuration: " + file);
  return [stat.mode, stat.uid, stat.gid].join("/");
}

function observe(file: string) {
  if (!fs.lstatSync(file, { throwIfNoEntry: false })) return { permission: null, text: "" };
  return { permission: permission(file), text: fs.readFileSync(file, "utf8") };
}

function check(intent: Intent): boolean {
  const current = observe(intent.path);
  const original = observe(intent.original);
  if (current.text === intent.after && current.permission && (intent.permission === null || current.permission === intent.permission)) {
    if (intent.before === intent.after || (original.text === intent.before && original.permission === intent.permission)) return true;
  } else if (current.text === intent.before && current.permission === intent.permission &&
             (!original.permission || original.text === intent.after)) return false;
  throw new Error(`configuration changed during setup; inspect ${intent.path} and preserved ${intent.original}`);
}

export function beginConfiguration(root: string, changes: Change[], supervised: boolean, automatic = false, native = false, review?: string, github?: string) {
  const marker = path.join(root, "configuring");
  if (!fs.existsSync(marker)) {
    const intents = changes.map(change => ({
      ...change, permission: observe(change.path).permission,
      original: path.join(path.dirname(change.path), ".loom-" + randomUUID()),
    }));
    atomicWriteText(marker, JSON.stringify({ intents, supervised, automatic, native, review, github }));
  }
  const saved = JSON.parse(fs.readFileSync(marker, "utf8")) as { intents: Intent[]; supervised: boolean; automatic?: boolean; native?: boolean; review?: string; github?: string };
  if (saved.github !== github || !!saved.native !== native || (saved.review !== undefined && saved.review !== review) || !!saved.automatic !== automatic || saved.supervised !== supervised || saved.intents.length !== changes.length) throw new Error("resume with original setup options");
  for (const [index, intent] of saved.intents.entries()) {
    if (intent.path !== changes[index]?.path || intent.after !== changes[index]?.after ||
        path.dirname(intent.original) !== path.dirname(intent.path) || !/^\.loom-[a-f0-9-]+$/.test(path.basename(intent.original))) throw new Error("configuration changed during recovery");
    check(intent);
  }
  return async (trackWriter: TrackWriter) => {
    for (const intent of saved.intents) {
      if (check(intent)) continue;
      fs.mkdirSync(path.dirname(intent.path), { recursive: true });
      if (intent.permission === null) {
        fs.writeFileSync(intent.path, intent.after, { flag: "wx", mode: 0o600 });
      } else {
        if (!fs.existsSync(intent.original)) {
          fs.writeFileSync(intent.original, intent.after, { flag: "wx", mode: 0o600 });
          fs.chmodSync(intent.original, fs.lstatSync(intent.path).mode & 0o777);
        }
        // Exchange retains even an edit saved after the last comparison.
        await exchangeInstallation(root, intent.path, intent.original, trackWriter);
      }
      if (!check(intent)) throw new Error("configuration did not converge");
    }
    return () => {
      if (!saved.intents.every(check)) throw new Error("configuration changed before activation");
      fs.unlinkSync(marker);
    };
  };
}
