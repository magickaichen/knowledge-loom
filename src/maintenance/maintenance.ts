import { isStableVersion, compareVersions } from "./version.js";
import { exchangeInstallation, type TrackWriter } from "./exchange.js";
import { spawnSync } from "node:child_process";
import { withVaultLock } from "../knowledge-loom/vault-lock.js";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { githubReleases, type ReleaseSource } from "./releases.js";
import { copyBundle, readAdvisories, type Advisory, fingerprint, SKILLS, validateBundle } from "./bundle.js";

export interface MaintenanceOptions {
  command: "bootstrap" | "status" | "use";
  home: string;
  source?: string;
  bootstrapRunner?: string;
  targets?: string[];
  loadedVersion?: string;
  pin?: string;
  lockWaitMs?: number;
}
interface InstallationLink { originalLink?: string; target: string; backup: string; route: "copy" | "symlink" | "skills-cli"; }
interface Recovery { attempts: number; retryAt: number; error: string; }
interface Pending { advisories: Advisory[]; bundle: string; installedVersion: string; installedRevision: string; fingerprints: Record<string, string>; lastCheck: number; }
interface State {
  checkRequested?: boolean;
  attempt?: number;
  advisories?: Advisory[];
  adopting?: boolean;
  pending?: Pending;
  recovery?: Recovery;
  schema: 1;
  installedRevision?: string;
  lastCheck?: number;
  pin?: string;
  links: InstallationLink[];
  installedVersion: string;
  bundle: string;
  fingerprints: Record<string, string>;
}
export interface MaintenanceResult {
  installations?: InstallationLink[];
  advisories?: Advisory[];
  restartRequired?: false;
  status: string;
  installedVersion: string;
  loadedVersion: string;
  entryPoint: string;
  installedRevision?: string;
  lastCheck?: number;
  recovery?: Recovery;
}
function save(file: string, value: unknown): void {
  const temporary = `${file}.${randomUUID()}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2));
  fs.renameSync(temporary, file);
}
function installationRoute(target: string): InstallationLink["route"] {
  let directory = path.dirname(target);
  while (true) {
    for (const file of ["skills-lock.json", ".skill-lock.json"]) {
      const candidate = path.join(directory, file);
      if (!fs.existsSync(candidate)) continue;
      const metadata: unknown = JSON.parse(fs.readFileSync(candidate, "utf8"));
      if (metadata && typeof metadata === "object" && "skills" in metadata && metadata.skills && typeof metadata.skills === "object" && path.basename(target) in metadata.skills) return "skills-cli";
    }
    const parent = path.dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }
  return fs.lstatSync(target).isSymbolicLink() ? "symlink" : "copy";
}
async function finishAdoption(root: string, state: State, trackWriter: TrackWriter): Promise<void> {
  const current = path.join(root, "current");
  if (!fs.lstatSync(current, { throwIfNoEntry: false })) fs.symlinkSync(state.bundle, current);
  else if (fs.realpathSync(current) !== state.bundle) throw new Error("unexpected bootstrap pointer");
  for (const link of state.links) {
    const expected = path.join(root, "current", "skills", path.basename(link.target));
    const existing = fs.lstatSync(link.target, { throwIfNoEntry: false });
    if (existing?.isSymbolicLink() && fs.readlinkSync(link.target) === expected) continue;
    if (!existing || fingerprint(link.target) !== state.fingerprints[path.basename(link.target)] || (existing.isSymbolicLink() ? fs.readlinkSync(link.target) : undefined) !== link.originalLink) throw new Error(`local modification during adoption: ${link.target}`);
    const prepared = fs.lstatSync(link.backup, { throwIfNoEntry: false });
    if (prepared && (!prepared.isSymbolicLink() || fs.readlinkSync(link.backup) !== expected)) throw new Error(`adoption backup collision: ${link.backup}`);
    if (!prepared) {
      fs.mkdirSync(path.dirname(link.backup), { recursive: true });
      fs.symlinkSync(expected, link.backup);
    }
    await exchangeInstallation(root, link.target, link.backup, trackWriter);
  }
  delete state.adopting;
}
export interface MaintenancePorts { executable?: Buffer; releases?: ReleaseSource; now?: () => number; }
const RELEASE_INTERVAL = 604_800_000;

function applicableAdvisories(installed: State | Pending, loadedVersion?: string): Advisory[] {
  return (installed.advisories ?? []).filter((advisory) => advisory.affectedVersions.includes(installed.installedVersion)
    || (loadedVersion !== undefined && advisory.affectedVersions.includes(loadedVersion)));
}

// Even maintenance status can acquire locks and finish interrupted writes.
export function inspectRelease(home: string, loadedVersion: string | undefined, now: number) {
  const root = path.join(home, ".local/share/knowledge-loom");
  const file = path.join(root, "state.json");
  const base = { entryPoint: path.join(root, "maintenance.cjs"), loadedVersion: loadedVersion ?? "unknown" };
  if (!fs.existsSync(file)) return { ...base, status: "not-bootstrapped", installedVersion: "unknown", advisories: [] };
  const state = JSON.parse(fs.readFileSync(file, "utf8")) as State;
  const current = fs.realpathSync(path.join(root, "current"));
  const installed = state.pending?.bundle === current ? state.pending : state;
  if (state.schema !== 1 || installed.bundle !== current || state.adopting) throw new Error("cannot verify current installation without recovery");
  const checked = installed.lastCheck;
  const stale = state.checkRequested || state.recovery || state.attempt !== undefined
    || (checked !== undefined && (now < checked || now - checked >= RELEASE_INTERVAL));
  return {
    ...base, status: "read-only", installedVersion: installed.installedVersion, installedRevision: installed.installedRevision,
    advisories: applicableAdvisories(installed, loadedVersion), lastCheck: checked,
    freshness: checked === undefined ? "unknown" : stale ? "stale" : "cached",
  };
}
export async function maintain(options: MaintenanceOptions, ports: MaintenancePorts = {}): Promise<MaintenanceResult> {
  return withInstallation(options, ports, check => check());
}

export async function withInstallation<T>(
  options: MaintenanceOptions, ports: MaintenancePorts,
  work: (check: () => Promise<MaintenanceResult>) => Promise<T>,
): Promise<T> {
  const root = path.join(fs.realpathSync(options.home), ".local", "share", "knowledge-loom");
  const unavailable = (status: string) => work(async () => ({
    status, installedVersion: "unknown", loadedVersion: options.loadedVersion ?? "unknown", entryPoint: path.join(root, "maintenance.cjs"),
  }));
  if (options.command !== "bootstrap" && !fs.existsSync(root)) return unavailable("not-bootstrapped");
  fs.mkdirSync(root, { recursive: true });
  const lock = path.join(root, "lock.git");
  if (!fs.existsSync(path.join(lock, "HEAD")) && spawnSync("git", ["init", "--bare", lock], { timeout: 10_000 }).status !== 0) throw new Error("cannot initialize installation lock");
  const acquired = await withVaultLock(lock, trackWriter => work(() => maintainLocked(options, ports, trackWriter)), options.lockWaitMs ?? 2_000);
  return acquired.acquired ? acquired.value : unavailable("busy");
}
async function maintainLocked(options: MaintenanceOptions, ports: MaintenancePorts, trackWriter: TrackWriter): Promise<MaintenanceResult> {
  const root = path.join(fs.realpathSync(options.home), ".local", "share", "knowledge-loom");
  const entryPoint = path.join(root, "maintenance.cjs");
  const stateFile = path.join(root, "state.json");
  const result = (status: string, version: string): MaintenanceResult => ({ status, installedVersion: version, loadedVersion: options.loadedVersion ?? "unknown", entryPoint });
  if (options.command === "bootstrap" && !fs.existsSync(stateFile)) {
    if (!options.source || !options.targets?.length) throw new Error("bootstrap requires source and targets");
    if (spawnSync("python3", ["--version"], { timeout: 10_000 }).status !== 0) throw new Error("bootstrap requires Python 3 for atomic adoption");
    const version = validateBundle(options.source);
    const links: InstallationLink[] = [];
    for (const directory of options.targets) {
      for (const name of SKILLS) {
        const target = path.join(fs.realpathSync(directory), name);
        const canonical = fs.realpathSync(target);
        if (/[\\/](?:\.codex|\.claude)[\\/]plugins[\\/]/.test(canonical)) throw new Error(`plugin installation requires its owner to update: ${target}`);
        if (fingerprint(target) !== fingerprint(path.join(options.source, "skills", name))) throw new Error(`local modification collision: ${target}`);
        links.push({ target, backup: path.join(root, "backups", String(links.length), name), route: installationRoute(target), ...(fs.lstatSync(target).isSymbolicLink() ? { originalLink: fs.readlinkSync(target) } : {}) });

      }
    }
    fs.mkdirSync(root, { recursive: true });
    const bundle = path.join(root, "bundles", randomUUID());
    copyBundle(options.source, bundle);
    const runnerSource = options.bootstrapRunner ?? path.join(options.source, "dist", "maintenance.cjs");
    const temporaryRunner = `${entryPoint}.${randomUUID()}.tmp.cjs`;
    fs.copyFileSync(runnerSource, temporaryRunner);
    if (spawnSync(process.execPath, [temporaryRunner, "--help"], { timeout: 10_000 }).status !== 0) throw new Error("external entry point verification failed");
    fs.renameSync(temporaryRunner, entryPoint);
    const fingerprints = Object.fromEntries(SKILLS.map((name) => [name, fingerprint(path.join(bundle, "skills", name))]));
    const state: State = { schema: 1, adopting: true, links, installedVersion: version, bundle, fingerprints };
    save(stateFile, state);
    await finishAdoption(root, state, trackWriter);
    save(stateFile, state);
    return { ...result("bootstrapped", version), installations: links };
  }
  if (!fs.existsSync(stateFile)) return result("not-bootstrapped", "unknown");
  const verifyOwner = () => {
    if (ports.executable && (!fs.existsSync(entryPoint) || !ports.executable.equals(fs.readFileSync(entryPoint)))) {
      throw new Error("external maintenance owner differs; complete setup before updating skills");
    }
  };
  if (options.command === "use") verifyOwner();
  const state = JSON.parse(fs.readFileSync(stateFile, "utf8")) as State;
  let recovered = false;
  if (state.adopting) {
    await finishAdoption(root, state, trackWriter);
    save(stateFile, state);
    recovered = true;
  }
  if (state.pending) {
    const current = fs.realpathSync(path.join(root, "current"));
    if (current === state.pending.bundle) {
      Object.assign(state, state.pending);
      delete state.recovery;
      delete state.checkRequested;
    } else if (current !== state.bundle) throw new Error("unrecognized current bundle; recovery requires inspection");
    delete state.pending;
    delete state.attempt;
    save(stateFile, state);
    recovered = true;
  }
  if (state.attempt !== undefined) {
    state.recovery = { attempts: 1, retryAt: (ports.now ?? Date.now)() + 60_000, error: "interrupted release check or staging; previous bundle retained" };
    delete state.attempt;
    save(stateFile, state);
    recovered = true;
  }
  if (options.command === "bootstrap" && options.targets?.length) {
    const added: InstallationLink[] = [];
    for (const directory of options.targets) for (const name of SKILLS) {
      const target = path.join(fs.realpathSync(directory), name);
      if (state.links.some((link) => link.target === target)) continue;
      if (/[\\/](?:\.codex|\.claude)[\\/]plugins[\\/]/.test(fs.realpathSync(target))) throw new Error(`plugin installation requires its owner to update: ${target}`);
      if (fingerprint(target) !== state.fingerprints[name]) throw new Error(`local modification collision: ${target}`);
      added.push({ target, backup: path.join(root, "backups", String(state.links.length + added.length), name), route: installationRoute(target), ...(fs.lstatSync(target).isSymbolicLink() ? { originalLink: fs.readlinkSync(target) } : {}) });
    }
    if (added.length) {
      state.links.push(...added);
      state.adopting = true;
      save(stateFile, state);
      await finishAdoption(root, state, trackWriter);
      save(stateFile, state);
    }
  }
  const report = (status: string): MaintenanceResult => {
    const installed = state.pending && fs.realpathSync(path.join(root, "current")) === state.pending.bundle ? state.pending : state;
    return {
      ...result(status, installed.installedVersion),
      restartRequired: false,
      installations: state.links,
      advisories: applicableAdvisories(installed, options.loadedVersion),
      ...(installed.installedRevision ? { installedRevision: installed.installedRevision } : {}),
      ...(state.lastCheck !== undefined ? { lastCheck: state.lastCheck } : {}),
      ...(state.recovery ? { recovery: state.recovery } : {}),
    };
  };
  if (options.command === "status" || options.command === "bootstrap") return report(recovered ? "recovered" : "ready");
  const now = (ports.now ?? Date.now)();
  if (options.pin !== undefined && options.pin !== (state.pin ?? "none")) {
    if (!isStableVersion(options.pin) && options.pin !== "none") throw new Error("pin must be a stable version or none");
    if (options.pin === "none") delete state.pin;
    else state.pin = options.pin;
    state.checkRequested = true;
    save(stateFile, state);
  }
  if (state.recovery && now < state.recovery.retryAt) return report("backoff");
  try {
    if (!state.checkRequested && state.lastCheck !== undefined && now - state.lastCheck < RELEASE_INTERVAL) return report("not-due");
    state.attempt = now;
    save(stateFile, state);
    const releases = ports.releases ?? githubReleases;
    const stable = (await releases.list()).filter((release) => release.published && !release.prerelease && isStableVersion(release.version));
    let selected = state.pin ? stable.find((release) => release.version === state.pin) : stable.sort((a, b) => compareVersions(b.version, a.version))[0];
    if (!selected) throw new Error("no matching published stable release");
    if (releases.resolve) selected = await releases.resolve(selected);
    if (!/^[a-f0-9]{40}$/.test(selected.revision)) throw new Error("release must resolve to a specific revision");
    const staged = path.join(root, "bundles", randomUUID());
    fs.mkdirSync(staged, { recursive: true });
    await releases.stage(selected, staged);
    if (validateBundle(staged) !== selected.version) throw new Error("release version mismatch");
    const advisories = readAdvisories(staged);
    if (selected.version === state.installedVersion || (!state.pin && compareVersions(selected.version, state.installedVersion) < 0)) {
      const sameBundle = selected.version === state.installedVersion && SKILLS.every((name) => fingerprint(path.join(staged, "skills", name)) === fingerprint(path.join(state.bundle, "skills", name)));
      fs.rmSync(staged, { recursive: true, force: true });
      state.advisories = advisories;
      if (sameBundle) state.installedRevision = selected.revision;
      delete state.attempt;
      delete state.recovery;
      delete state.checkRequested;
      state.lastCheck = (ports.now ?? Date.now)();
      save(stateFile, state);
      return report("current");
    }
    for (const link of state.links) {
      const name = path.basename(link.target);
      if (!fs.lstatSync(link.target).isSymbolicLink() || fs.readlinkSync(link.target) !== path.join(root, "current", "skills", name) || fingerprint(link.target) !== state.fingerprints[name]) throw new Error(`local modification collision: ${link.target}`);
    }
    verifyOwner();
    state.pending = { advisories, bundle: staged, installedVersion: selected.version, installedRevision: selected.revision, fingerprints: Object.fromEntries(SKILLS.map((name) => [name, fingerprint(path.join(staged, "skills", name))])), lastCheck: (ports.now ?? Date.now)() };
    save(stateFile, state);
    const pointer = path.join(root, `current.${randomUUID()}`);
    fs.symlinkSync(staged, pointer);
    fs.renameSync(pointer, path.join(root, "current"));
    Object.assign(state, state.pending);
    delete state.pending;
    delete state.attempt;
    delete state.recovery;
    delete state.checkRequested;
    state.lastCheck = (ports.now ?? Date.now)();
    save(stateFile, state);
    return report("updated");
  } catch (error) {
    delete state.attempt;
    const attempts = Math.min((state.recovery?.attempts ?? 0) + 1, 10);
    state.recovery = { attempts, retryAt: now + Math.min(60_000 * 2 ** (attempts - 1), 21_600_000), error: error instanceof Error ? error.message : String(error) };
    save(stateFile, state);
    return report("failed");
  }
}
