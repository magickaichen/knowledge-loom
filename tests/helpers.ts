import { loadVault } from "../src/knowledge-loom/contract.ts";
import { governanceEvidence } from "../src/knowledge-loom/governance.ts";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { TestContext } from "node:test";
import { fileURLToPath } from "node:url";

import { isUnknownRecord } from "../src/knowledge-loom/contract.ts";
import type { UnknownRecord } from "../src/knowledge-loom/types.ts";

export const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const FIXTURES = path.join(PACKAGE_ROOT, "tests", "fixtures");

export function temporaryDirectory(t: TestContext, prefix = "knowledge-loom-test-"): string {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

export function copyFixture(name: string, destination: string): string {
  fs.cpSync(path.join(FIXTURES, name), destination, { recursive: true });
  return destination;
}

/** Synthetic release metadata keeps upgrade scenarios independent of the shipping version. */
export function copyReleaseFixture(destination: string, version: string): string {
  fs.cpSync(path.join(PACKAGE_ROOT, "skills"), path.join(destination, "skills"), { recursive: true });
  fs.cpSync(path.join(PACKAGE_ROOT, "managed"), path.join(destination, "managed"), { recursive: true });
  fs.writeFileSync(path.join(destination, "package.json"), JSON.stringify({ version }));
  return destination;
}

export function readJson<T>(relative: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, relative), "utf8")) as T;
}

export function asRecord(value: unknown, description = "value"): UnknownRecord {
  if (!isUnknownRecord(value)) throw new Error(`${description} must be a mapping`);
  return value;
}

export function governed(root: string, operation = "access", registry?: string, runtime = "codex", resolution?: string): string[] {
  const session = runtime + "/synthetic";
  const evidence = governanceEvidence(loadVault(root), operation, { session, ...(registry ? { registry } : {}), ...(resolution ? { resolution } : {}) });
  return ["--session", session, "--governed", evidence];
}

export function routed(home: string, root: string, runtime = "codex", operation = "access", resolution?: string): string[] {
  const pointer = path.join(home, ".local/share/knowledge-loom/current");
  const prefix = fs.existsSync(pointer) ? runtime + "/" + path.basename(fs.realpathSync(pointer)) : runtime;
  return ["--home", home, "--runtime", runtime, "--operation", operation,
    ...governed(root, operation, path.join(home, ".config/knowledge-vault/registry.yaml"), prefix, resolution)];
}
