import { createHash } from "node:crypto";
import fs from "node:fs";
import { ContractError, isUnknownRecord, validateContractData } from "./contract.js";
import { gitOutput } from "./git.js";
import { canonicalPath, resolveVaultPath, resolveVaultPatternPrefix } from "./pathing.js";
import { defaultRegistryPath } from "./registry.js";
import type { LoadedVault } from "./types.js";

export function validateAuthority(vault: LoadedVault): void {
  const errors = validateContractData(vault.contract).filter((item) => item.severity === "error");
  if (errors.length) throw new ContractError(`invalid contract: ${errors.map((item) => item.message).join("; ")}`);
  const contract = vault.contract;
  const navigation = isUnknownRecord(contract.navigation) ? contract.navigation : {};
  const files = [contract.instruction_roots, navigation.entrypoints].flatMap((value) => Array.isArray(value) ? value : []);
  const views = isUnknownRecord(contract.focus_views) ? contract.focus_views : {};
  for (const view of Object.values(views)) if (isUnknownRecord(view)) files.push(view.path);
  for (const relative of files) {
    const resolved = resolveVaultPath(vault.root, relative);
    if (!resolved || !fs.statSync(resolved, { throwIfNoEntry: false })?.isFile()) throw new ContractError("contract file is missing or crosses the vault boundary");
  }
  const profiles = isUnknownRecord(contract.metadata_profiles) ? contract.metadata_profiles : {};
  const privacy = isUnknownRecord(contract.privacy) ? contract.privacy : {};
  const patterns: unknown[] = Array.isArray(privacy.never_track) ? [...privacy.never_track] : [];
  for (const profile of Object.values(profiles)) if (isUnknownRecord(profile) && Array.isArray(profile.paths)) patterns.push(...profile.paths);
  for (const pattern of patterns) if (!resolveVaultPatternPrefix(vault.root, pattern)) throw new ContractError("contract pattern crosses the vault boundary");
}

export interface Governance {
  enable_inbound?: boolean;
  remote?: string;
  branch?: string;
  apply?: boolean;
  resolution?: string;
  session?: string;
  governed?: string;
  registry?: string;
}

export function governanceEvidence(vault: LoadedVault, operation: string, options: Governance, issued = Date.now()): string {
  if (!options.session?.trim() || !["access", "sync"].includes(operation)) throw new Error("govern requires --session and --operation access or sync");
  validateAuthority(vault);
  const sync = isUnknownRecord(vault.contract.sync) ? vault.contract.sync : {};
  const inbound = isUnknownRecord(sync.inbound) ? sync.inbound : {};
  if (options.enable_inbound && (operation !== "access" || !options.remote || !options.branch)) {
    throw new ContractError("inbound configuration requires access, --remote and --branch");
  }
  if (!options.enable_inbound && (options.remote || options.branch || options.apply)) throw new ContractError("configuration requires --enable-inbound");
  if (options.resolution && operation !== "sync") throw new ContractError("resolution requires sync");
  const remote = options.enable_inbound ? options.remote : inbound.remote;
  const target = typeof remote === "string" ? [
    gitOutput(vault.root, ["symbolic-ref", "--quiet", "HEAD"]),
    gitOutput(vault.root, ["remote", "get-url", "--all", "--", remote]),
    gitOutput(vault.root, ["remote", "get-url", "--push", "--all", "--", remote]),
  ] : null;
  const registry = canonicalPath(options.registry ?? defaultRegistryPath());
  const files = [vault.contractPath, ...(vault.contract.instruction_roots as string[]).map(relative => resolveVaultPath(vault.root, relative)!)];
  if (fs.existsSync(registry)) files.push(registry);
  if (options.resolution) {
    const stat = fs.lstatSync(options.resolution);
    if (!stat.isFile() || stat.size > 262144) throw new ContractError("resolution must be a bounded JSON file");
    files.push(options.resolution);
  }
  const digest = createHash("sha256").update(JSON.stringify([
    issued, options.session, operation, vault.root, registry, target,
    options.enable_inbound ? [remote, options.branch, !!options.apply] : null, !!options.resolution,
    files.map(file => [fs.realpathSync(file), createHash("sha256").update(fs.readFileSync(file)).digest("hex")]),
  ])).digest("hex");
  return issued + "." + digest;
}

export function requireGovernance(vault: LoadedVault, operation: string, options: Governance): void {
  const issued = Number(options.governed?.split(".")[0]);
  const age = Date.now() - issued;
  if (!Number.isSafeInteger(issued) || age < 0 || age > 300_000 || options.governed !== governanceEvidence(vault, operation, options, issued)) {
    throw new ContractError("missing or stale --governed evidence. Read the contract and every instruction root, then run govern for this session and operation if authorized");
  }
}
