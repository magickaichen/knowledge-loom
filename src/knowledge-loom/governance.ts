import { createHash } from "node:crypto";
import fs from "node:fs";
import { validateAuthority } from "./access.js";
import { canonicalPath, resolveVaultPath } from "./pathing.js";
import { defaultRegistryPath } from "./registry.js";
import type { LoadedVault } from "./types.js";

export interface Governance {
  session?: string;
  governed?: string;
  registry?: string;
}

export function governanceEvidence(vault: LoadedVault, operation: string, options: Governance, issued = Date.now()): string {
  if (!options.session?.trim() || !["access", "sync"].includes(operation)) throw new Error("govern requires --session and --operation access or sync");
  validateAuthority(vault);
  const registry = canonicalPath(options.registry ?? defaultRegistryPath());
  const files = [vault.contractPath, ...(vault.contract.instruction_roots as string[]).map(relative => resolveVaultPath(vault.root, relative)!)];
  if (fs.existsSync(registry)) files.push(registry);
  const digest = createHash("sha256").update(JSON.stringify([
    issued, options.session, operation, vault.root, registry,
    files.map(file => [fs.realpathSync(file), createHash("sha256").update(fs.readFileSync(file)).digest("hex")]),
  ])).digest("hex");
  return issued + "." + digest;
}

export function requireGovernance(vault: LoadedVault, operation: string, options: Governance): void {
  const issued = Number(options.governed?.split(".")[0]);
  const age = Date.now() - issued;
  if (!Number.isSafeInteger(issued) || age < 0 || age > 300_000 || options.governed !== governanceEvidence(vault, operation, options, issued)) {
    throw new Error("missing or stale --governed evidence. Read the contract and every instruction root, then run govern for this session and operation if authorized");
  }
}
