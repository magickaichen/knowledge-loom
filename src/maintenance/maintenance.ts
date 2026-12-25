import { githubGrant } from "./github.js";
import { admitWriter, nativeIdle } from "./admission.js";
import { digest, launcher, probe, RUNNER } from "./owner.js";
import { isStableVersion, compareVersions } from "./version.js";
import { exchangeInstallation, type TrackWriter } from "./exchange.js";
import { spawnSync } from "node:child_process";
import { withVaultLock } from "../knowledge-loom/vault-lock.js";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { GitHubReleases, type ReleaseSource } from "./releases.js";
import { copyBundle, readAdvisories, type Advisory, fingerprint, SKILLS, validateBundle } from "./bundle.js";

export interface MaintenanceOptions {
  command: "bootstrap" | "status" | "use";
  home: string;
  source?: string;
  bootstrapRunner?: string;
  setup?: boolean;
  migrate?: boolean;
  supervised?: boolean;
  targets?: string[];
  loadedVersion?: string;
  pin?: string;
  afterSession?: string;
  afterStart?: string;
  resumeStart?: boolean;
  nativeSetup?: boolean;
  lockWaitMs?: number;
}
interface InstallationLink { originalLink?: string; target: string; backup: string; route: "copy" | "symlink" | "skills-cli"; }
interface Recovery { paused?: boolean; attempts: number; retryAt: number; error: string; }
interface Pending { tree: string; runnerHash: string; advisories: Advisory[]; bundle: string; installedVersion: string; installedRevision?: string; fingerprints: Record<string, string>; lastCheck?: number; }
interface State {
  tree?: string;
  bindingsHash?: string;
  completedExit?: { from: string; to: string };
  supervised?: boolean;
  prepared?: Pending;
  runnerHash?: string;
  checkRequested?: boolean;
  attempt?: number;
  advisories?: Advisory[];
  adopting?: boolean;
  pending?: Pending;
  nativePending?: string;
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
  activation?: "unverified";
  preparedVersion?: string;
  instruction?: string;
  waitingForIdle?: boolean;
  status: string;
  installedVersion: string;
  loadedVersion: string;
  entryPoint: string;
  installedRevision?: string;
  lastCheck?: number;
  recovery?: Recovery;
}
const previousLauncher = "e55c98b091b9be29fb226b80c6d5bb95fc702df92004818c9e614bed67e1e775";
function sameSkills(a: State | Pending, b: State | Pending) {
  return SKILLS.every(name => a.fingerprints[name] === b.fingerprints[name]);
}

function skillHashes(bundle: string) {
  return Object.fromEntries(SKILLS.map(name => [name, fingerprint(path.join(bundle, "skills", name))]));
}

function flushDirectory(directory: string) {
  const fd = fs.openSync(directory, "r");
  try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
}

function switchBundle(root: string, staged: string) {
  const pointer = path.join(root, `current.${randomUUID()}`);
  fs.symlinkSync(staged, pointer);
  fs.renameSync(pointer, path.join(root, "current"));
  flushDirectory(root);
}

function save(file: string, value: unknown): void {
  const temporary = `${file}.${randomUUID()}.tmp`;
  const fd = fs.openSync(temporary, "wx", 0o600);
  try {
    fs.writeFileSync(fd, JSON.stringify(value, null, 2));
    fs.fsyncSync(fd);
  } finally { fs.closeSync(fd); }
  fs.renameSync(temporary, file);
  flushDirectory(path.dirname(file));
}
export function sealBindings(root: string, supervised: boolean): void {
  const file = path.join(root, "state.json");
  const state = JSON.parse(fs.readFileSync(file, "utf8")) as State;
  verifyTree(root, state);
  verifyLinks(root, state.links, state);
  if (fs.realpathSync(path.join(root, "current")) !== state.bundle || fs.readFileSync(path.join(root, "maintenance.cjs"), "utf8") !== launcher) throw new Error("owner changed before activation");
  state.bindingsHash = digest(path.join(root, "runtimes.json"));
  delete state.completedExit;
  state.supervised = supervised;
  save(file, state);
}

// The legacy tree digest does not include directory modes. Compare directly
// against the live generation, including the bundle and skill roots.
function preserveDirectories(previous: string, candidate: string): void {
  const visit = (before: string, after: string) => {
    const original = fs.lstatSync(before);
    const next = fs.lstatSync(after);
    if (!next.isDirectory() || original.uid !== next.uid || original.gid !== next.gid ||
        (original.mode & 0o7777) !== (next.mode & 0o7777)) throw new Error("directory permissions changed: " + before);
    for (const entry of fs.readdirSync(before, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const target = path.join(after, entry.name);
      if (fs.existsSync(target)) visit(path.join(before, entry.name), target);
    }
  };
  visit(previous, candidate);
}

function verifyTree(root: string, active: State | Pending): void {
  if (path.dirname(active.bundle) !== path.join(root, "bundles") || fs.realpathSync(active.bundle) !== active.bundle ||
      fingerprint(active.bundle) !== active.tree) throw new Error("local modification in managed bundle; inspect installation");
}

function verifyLinks(root: string, links: InstallationLink[], active: State | Pending) {
  for (const link of links) {
    const name = path.basename(link.target);
    const expected = path.join(root, "current", "skills", name);
    if (!fs.lstatSync(link.target).isSymbolicLink() || fs.readlinkSync(link.target) !== expected ||
        fingerprint(link.target) !== active.fingerprints[name]) throw new Error(`local modification collision: ${link.target}`);
  }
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
export interface MaintenancePorts { deferActivation?: boolean; checkScope?: () => void; executable?: Buffer; releases?: ReleaseSource; now?: () => number; }
const RELEASE_INTERVAL = 604_800_000;

function applicableAdvisories(installed: State | Pending, loadedVersion?: string): Advisory[] {
  return (installed.advisories ?? []).filter((advisory) => advisory.affectedVersions.includes(installed.installedVersion)
    || (loadedVersion !== undefined && advisory.affectedVersions.includes(loadedVersion)));
}

// Even maintenance status can acquire locks and finish interrupted writes.
export function inspectRelease(home: string, loadedVersion: string | undefined, now: number) {
  const root = path.join(fs.realpathSync(home), ".local/share/knowledge-loom");
  const file = path.join(root, "state.json");
  const base = { entryPoint: path.join(root, "maintenance.cjs"), loadedVersion: loadedVersion ?? "unknown" };
  if (!fs.existsSync(file)) return { ...base, status: "not-bootstrapped", installedVersion: "unknown", advisories: [] };
  const state = JSON.parse(fs.readFileSync(file, "utf8")) as State;
  const current = fs.realpathSync(path.join(root, "current"));
  const installed = state;
  if (state.schema !== 1 || installed.bundle !== current || state.adopting) throw new Error("cannot verify current installation without recovery");
  if (state.pending || fs.existsSync(path.join(root, "configuring"))) throw new Error("pending installation; resume authorized setup or use");
  verifyTree(root, installed);
  const receipt = path.join(root, "runtimes.json");
  if ((state.bindingsHash || fs.existsSync(receipt)) && digest(receipt) !== state.bindingsHash) throw new Error("runtime ownership changed");
  if ((fs.lstatSync(base.entryPoint).mode & 0o777) !== 0o600 || fs.readFileSync(base.entryPoint, "utf8") !== launcher) throw new Error("maintenance owner changed");
  verifyLinks(root, state.links, installed);
  const checked = installed.lastCheck;
  const stale = state.checkRequested || state.recovery || state.attempt !== undefined
    || (checked !== undefined && (now < checked || now - checked >= RELEASE_INTERVAL));
  return {
    ...base, status: "read-only", activation: "unverified", supervised: !!state.supervised, preparedVersion: state.prepared?.installedVersion, recovery: state.recovery, generation: path.basename(current), skillRoot: path.join(current, "skills"), installations: state.links, installedVersion: installed.installedVersion, installedRevision: installed.installedRevision,
    advisories: applicableAdvisories(installed, loadedVersion), lastCheck: checked,
    freshness: checked === undefined ? "unknown" : stale ? "stale" : "cached",
  };
}
export async function maintain(options: MaintenanceOptions, ports: MaintenancePorts = {}): Promise<MaintenanceResult> {
  return withInstallation(options, ports, check => check());
}

export async function withInstallation<T>(
  options: MaintenanceOptions, ports: MaintenancePorts,
  work: (check: () => Promise<MaintenanceResult>, trackWriter?: TrackWriter) => Promise<T>,
): Promise<T> {
  const root = path.join(fs.realpathSync(options.home), ".local", "share", "knowledge-loom");
  const unavailable = (status: string) => work(async () => ({
    status, installedVersion: "unknown", loadedVersion: options.loadedVersion ?? "unknown", entryPoint: path.join(root, "maintenance.cjs"),
  }));
  if (options.command !== "bootstrap" && !fs.existsSync(root)) return unavailable("not-bootstrapped");
  fs.mkdirSync(root, { recursive: true });
  const lock = path.join(root, "lock.git");
  if (!fs.existsSync(path.join(lock, "HEAD")) && spawnSync("git", ["init", "--bare", lock], { timeout: 10_000 }).status !== 0) throw new Error("cannot initialize installation lock");
  const acquired = await withVaultLock(lock, async trackWriter => {
    if (options.nativeSetup && !nativeIdle()) throw new Error("native clients busy or unknown");
    const exclusive = options.command === "bootstrap";
    const fd = exclusive ? admitWriter(root) : undefined;
    if (exclusive && fd === undefined) throw new Error("active session; stop clients before setup");
    try { return await work(() => maintainLocked(options, ports, trackWriter), trackWriter); }
    finally { if (fd !== undefined) fs.closeSync(fd); }
  }, options.lockWaitMs ?? 2_000);
  if (!acquired.acquired && options.setup) throw new Error("installation busy; retry setup later");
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
    if (!options.bootstrapRunner || digest(options.bootstrapRunner) !== digest(path.join(bundle, RUNNER))) throw new Error("bootstrap runner differs from release");
    const runnerHash = probe(bundle);
    if (fs.existsSync(entryPoint) && fs.readFileSync(entryPoint, "utf8") !== launcher) throw new Error("external owner collision");
    if (!fs.existsSync(entryPoint)) fs.writeFileSync(entryPoint, launcher, { flag: "wx", mode: 0o600 });
    const fingerprints = skillHashes(bundle);
    const state: State = { schema: 1, supervised: !!options.supervised, tree: fingerprint(bundle), runnerHash, advisories: readAdvisories(bundle), adopting: true, links, installedVersion: version, bundle, fingerprints };
    save(stateFile, state);
    await finishAdoption(root, state, trackWriter);
    save(stateFile, state);
    return { ...result("bootstrapped", version), installations: links };
  }
  if (!fs.existsSync(stateFile)) return result("not-bootstrapped", "unknown");
  const state = JSON.parse(fs.readFileSync(stateFile, "utf8")) as State;
  if (state.schema !== 1) throw new Error("unsupported installation schema");
  const binding = path.join(root, "runtimes.json");
  const native = options.afterStart !== undefined;
  if (options.resumeStart && (!native || !state.pending || state.nativePending !== options.afterStart)) throw new Error("no matching interrupted activation");
  function verifyNative() {
    if (!native) return;
    if (state.supervised || !state.bindingsHash || options.afterStart !== state.bindingsHash ||
        digest(binding) !== state.bindingsHash || options.pin !== undefined ||
        JSON.parse(fs.readFileSync(binding, "utf8")).native !== true ||
        options.bootstrapRunner !== path.join(options.resumeStart ? fs.realpathSync(path.join(root, "current")) : state.bundle, RUNNER)) throw new Error("native authorization or generation changed");
  }
  verifyNative();
  if (options.afterSession !== undefined) {
    if (!state.supervised || state.pending || state.adopting || !state.bindingsHash ||
        options.afterSession !== state.bindingsHash || digest(binding) !== state.bindingsHash ||
        options.pin !== undefined ||
        JSON.parse(fs.readFileSync(binding, "utf8")).automatic !== true) {
      throw new Error("session authorization changed; retry from a new session");
    }
  }
  const pointerPath = path.join(root, "current");
  const verifyOwner = (active: State | Pending, executing = true) => {
    ports.checkScope?.();
    verifyTree(root, active);
    if (!fs.lstatSync(entryPoint).isFile() || (fs.lstatSync(entryPoint).mode & 0o777) !== 0o600 || fs.readFileSync(entryPoint, "utf8") !== launcher ||
        fs.realpathSync(pointerPath) !== active.bundle || digest(path.join(active.bundle, RUNNER)) !== active.runnerHash ||
        (executing && ports.executable && !ports.executable.equals(fs.readFileSync(path.join(active.bundle, RUNNER))))) {
      throw new Error("external maintenance owner differs; complete setup before updating skills");
    }
    verifyLinks(root, state.links, active);
    if (!options.setup && (state.bindingsHash || fs.existsSync(binding))) {
      if (digest(binding) !== state.bindingsHash) throw new Error("runtime ownership changed; repeat setup");
      probe(active.bundle, options.home);
    }
  };
  if (!options.setup && fs.existsSync(path.join(root, "configuring"))) throw new Error("incomplete setup; resume from verified release");
  if (options.command === "use" && ports.executable && fs.readFileSync(entryPoint, "utf8") !== launcher) throw new Error("external owner differs; complete setup");
  if (options.afterSession !== undefined && options.bootstrapRunner !== path.join(state.bundle, RUNNER)) {
    const completed = state.completedExit;
    if (!completed || completed.to !== state.bundle || options.bootstrapRunner !== path.join(completed.from, RUNNER) ||
        !state.installedRevision || state.attempt !== undefined || state.recovery || state.prepared || state.checkRequested) {
      throw new Error("session generation changed without a matching completed update; inspect status");
    }
    verifyOwner(state, false);
    return { ...result("already-updated", state.installedVersion), activation: "unverified", installedRevision: state.installedRevision };
  }
  let recovered = false;
  if (state.adopting && options.command === "use") throw new Error("complete adoption with bootstrap or setup");
  if (state.adopting) {
    await finishAdoption(root, state, trackWriter);
    save(stateFile, state);
    recovered = true;
  }
  if (state.pending) {
    const fd = options.command === "bootstrap" ? undefined : admitWriter(root);
    if (options.command !== "bootstrap" && fd === undefined) return result("busy", state.installedVersion);
    try {
      if (native && !state.nativePending) throw new Error("unrecognized interrupted activation");
      if (state.nativePending) {
        if (state.nativePending !== state.bindingsHash || digest(binding) !== state.nativePending ||
            JSON.parse(fs.readFileSync(binding, "utf8")).native !== true || !sameSkills(state, state.pending))
          throw new Error("interrupted native authorization changed");
        verifyTree(root, state);
        verifyTree(root, state.pending);
        preserveDirectories(state.bundle, state.pending.bundle);
        for (const generation of [state, state.pending]) {
          if (probe(generation.bundle, options.home) !== generation.runnerHash) throw new Error("interrupted runner changed");
        }
        verifyNative();
      }
      const current = fs.realpathSync(path.join(root, "current"));
      if (current === state.pending.bundle) {
        verifyOwner(state.pending);
        if (!state.pending.installedRevision) {
          delete state.installedRevision;
          delete state.lastCheck;
        }
        Object.assign(state, state.pending);
        delete state.recovery;
        delete state.checkRequested;
      } else if (current !== state.bundle) throw new Error("unrecognized current bundle; recovery requires inspection");
      else if (state.runnerHash) {
        verifyOwner(state);
        verifyTree(root, state.pending);
        state.prepared = state.pending;
      }
      delete state.pending;
      delete state.nativePending;
      delete state.attempt;
      save(stateFile, state);
      recovered = true;
      if (options.resumeStart) return result("recovered", state.installedVersion);
    } finally { if (fd !== undefined) fs.closeSync(fd); }
  }
  if (state.attempt !== undefined) {
    state.recovery = { attempts: 1, retryAt: (ports.now ?? Date.now)() + 60_000, error: "interrupted release check or staging; previous bundle retained" };
    delete state.attempt;
    save(stateFile, state);
    recovered = true;
  }
  const legacyPatch = options.setup && options.migrate && state.installedVersion === "0.12.0" &&
    state.runnerHash === "a67dde74a462c110816347eeba9088c57361bd2d69db4fa5dac064fa0e5c8a17" &&
    options.source && validateBundle(options.source) === "0.12.3";
  // The only discovery change allowed by this explicit upgrade is the reviewed protocol.
  // Keep background activation and legacy recovery on their identical-skills paths.
  const protocolUpgrade = options.setup && options.migrate && options.nativeSetup &&
    state.installedVersion === "0.12.3" &&
    state.runnerHash === "c4ce5f223312db9e07e66753b0b37971342cebb7f8c344a7b284ca5b3b4d96f2" &&
    options.source && validateBundle(options.source) === "0.13.0";
  if (options.command === "bootstrap" && state.runnerHash) {
    if (options.setup && options.bootstrapRunner && digest(options.bootstrapRunner) !== state.runnerHash && !legacyPatch && !protocolUpgrade) throw new Error("run setup from the installed release");
    verifyTree(root, state);
    verifyLinks(root, state.links, state);
    if (fs.realpathSync(pointerPath) !== state.bundle || (fs.readFileSync(entryPoint, "utf8") !== launcher && !(legacyPatch && digest(entryPoint) === previousLauncher))) throw new Error("installation changed before setup");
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
  if (options.setup && options.source && (!state.runnerHash || legacyPatch || protocolUpgrade)) {
    if (state.pin && state.pin !== validateBundle(options.source)) throw new Error("existing release pin prevents migration");
    if (fs.realpathSync(pointerPath) !== state.bundle) throw new Error("unexpected current bundle");
    verifyLinks(root, state.links, state);
    const staged = path.join(root, "bundles", randomUUID());
    fs.mkdirSync(staged);
    const created = fs.lstatSync(staged);
    copyBundle(options.source, staged);
    if (!options.bootstrapRunner || digest(options.bootstrapRunner) !== digest(path.join(staged, RUNNER))) throw new Error("setup runner differs from source");
    const runnerHash = probe(staged);
    const candidate = { tree: fingerprint(staged), runnerHash, advisories: [...(state.advisories ?? []), ...readAdvisories(staged)], bundle: staged, installedVersion: validateBundle(staged), fingerprints: skillHashes(staged) };
    if (protocolUpgrade && (candidate.installedVersion !== "0.13.0" ||
        fingerprint(path.join(state.bundle, "skills")) !== "5d22f5e2fd672df39d3f01c4cf8ce09e04e43135bab0f96acca55bac5e7b4ae3" ||
        fingerprint(path.join(staged, "skills")) !== "36d4f3495acff8406f9e8f7947d8cc9ebd36cee98c5b4065f6e45230cba73b3f")) {
      throw new Error("unexpected skill tree for protocol upgrade");
    }
    if (legacyPatch && !sameSkills(candidate, state)) throw new Error("legacy recovery requires identical skills");
    preserveDirectories(state.bundle, staged);
    if (options.nativeSetup && !nativeIdle()) {
      // This fresh UUID has never been recorded or linked. No historical
      // bundle, interrupted intent or prepared release belongs to this retry.
      const observed = fs.lstatSync(staged);
      if (observed.dev !== created.dev || observed.ino !== created.ino || fingerprint(staged) !== candidate.tree ||
          fs.realpathSync(pointerPath) !== state.bundle) throw new Error("staging changed; preserve for inspection");
      fs.rmSync(staged, { recursive: true });
      throw new Error("native clients busy or unknown");
    }
    delete state.prepared;
    delete state.recovery;
    const prepared = path.join(root, randomUUID());
    if (fs.readFileSync(entryPoint, "utf8") !== launcher) {
      const legacy = legacyPatch ? previousLauncher : "cdb4710b526c45736ba58756e65a6792a4d5adde1e9c3732b050290860b1c981";
      if (digest(entryPoint) !== legacy) throw new Error("unknown maintenance owner; preserve it and inspect before migration");
      fs.writeFileSync(prepared, launcher, { mode: 0o600 });
      await exchangeInstallation(root, entryPoint, prepared, trackWriter);
      if (digest(prepared) !== legacy) throw new Error("entry changed during migration; preserved at " + prepared);
    }
    state.pending = candidate;
    save(stateFile, state);
    preserveDirectories(state.bundle, staged);
    switchBundle(root, staged);
    verifyOwner(state.pending, false);
    Object.assign(state, state.pending);
    delete state.pending;
    delete state.installedRevision;
    state.checkRequested = true;
    save(stateFile, state);
  }
  const report = (status: string): MaintenanceResult => {
    const installed = state.pending && fs.realpathSync(path.join(root, "current")) === state.pending.bundle ? state.pending : state;
    return {
      ...result(status, installed.installedVersion),
      activation: "unverified",
      ...(state.prepared ? { preparedVersion: state.prepared.installedVersion, waitingForIdle: native && status === "prepared", instruction: native ? "Waiting for native clients and readers to become idle." : "Close supervised sessions and retry use. If supervision is unknown, preview setup --supervised first." } : {}),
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
    delete state.prepared;
    save(stateFile, state);
  }
  function activate(candidate: Pending): MaintenanceResult {
    verifyTree(root, candidate);
    if (ports.deferActivation || (!state.supervised && !native)) return report("prepared");
    if (native) {
      verifyNative();
      if (!sameSkills(candidate, state) ||
          candidate.installedVersion.split(".").slice(0, 2).join(".") !== state.installedVersion.split(".").slice(0, 2).join(".")) {
        return { ...report("prepared"), waitingForIdle: false, instruction: "Discovery files or release series changed. Explicit migration required." };
      }
      if (!nativeIdle()) return report("prepared");
    }
    const fd = admitWriter(root);
    if (fd === undefined) return report("prepared");
    try {
      verifyOwner(state);
      verifyTree(root, candidate);
      if (probe(candidate.bundle, state.bindingsHash ? options.home : undefined) !== candidate.runnerHash) throw new Error("candidate changed");
      preserveDirectories(state.bundle, candidate.bundle);
      state.pending = candidate;
      if (native) state.nativePending = options.afterStart!;
      delete state.prepared;
      save(stateFile, state);
      verifyOwner(state);
      verifyTree(root, candidate);
      verifyNative();
      if (native && !nativeIdle()) {
        state.prepared = candidate;
        delete state.pending;
        delete state.nativePending;
        save(stateFile, state);
        return report("prepared");
      }
      preserveDirectories(state.bundle, candidate.bundle);
      verifyNative();
      switchBundle(root, candidate.bundle);
      verifyOwner(candidate, false);
      if (options.afterSession !== undefined) state.completedExit = { from: state.bundle, to: candidate.bundle };
      else delete state.completedExit;
      Object.assign(state, candidate);
      delete state.pending;
      delete state.nativePending;
      delete state.recovery;
      delete state.checkRequested;
      save(stateFile, state);
      return report("updated");
    } finally { fs.closeSync(fd); }
  }
  let pause = true;
  try {
    verifyOwner(state);
    if (state.recovery && now < state.recovery.retryAt) {
      const waiting = report("backoff");
      if (state.recovery.paused) delete waiting.advisories;
      return waiting;
    }
    if (state.prepared && now >= (state.prepared.lastCheck ?? 0) && now - (state.prepared.lastCheck ?? 0) < RELEASE_INTERVAL) return activate(state.prepared);
    delete state.prepared;
    if (!state.checkRequested && state.lastCheck !== undefined && now - state.lastCheck < RELEASE_INTERVAL) return report("not-due");
    state.attempt = now;
    save(stateFile, state);
    pause = false;
    const grant: unknown = state.bindingsHash && JSON.parse(fs.readFileSync(binding, "utf8")).github;
    if (state.bindingsHash && digest(binding) !== state.bindingsHash) throw new Error("runtime ownership changed");
    const releases = ports.releases ?? new GitHubReleases(options.home, grant !== undefined && grant === githubGrant(root));
    const stable = (await releases.list()).filter((release) => release.published && !release.prerelease && isStableVersion(release.version));
    let selected = state.pin ? stable.find((release) => release.version === state.pin) : stable.sort((a, b) => compareVersions(b.version, a.version))[0];
    if (!selected) throw new Error("no matching published stable release");
    if (releases.resolve) selected = await releases.resolve(selected);
    if (!/^[a-f0-9]{40}$/.test(selected.revision)) throw new Error("release must resolve to a specific revision");
    const staged = path.join(root, "bundles", randomUUID());
    fs.mkdirSync(staged, { recursive: true });
    await releases.stage(selected, staged);
    pause = true;
    if (validateBundle(staged) !== selected.version) throw new Error("release version mismatch");
    const advisories = readAdvisories(staged);
    const tree = fingerprint(staged);
    const runnerHash = probe(staged, state.bindingsHash ? options.home : undefined);
    if (fingerprint(staged) !== tree) throw new Error("candidate changed during probe");
    verifyOwner(state);
    if (selected.version === state.installedVersion || (!state.pin && compareVersions(selected.version, state.installedVersion) < 0)) {
      const sameBundle = selected.version === state.installedVersion && runnerHash === state.runnerHash && SKILLS.every((name) => fingerprint(path.join(staged, "skills", name)) === fingerprint(path.join(state.bundle, "skills", name)));
      if (selected.version === state.installedVersion && !sameBundle) throw new Error("release integrity mismatch at installed version");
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
    state.advisories = [...advisories, ...(state.advisories ?? []).filter(item => !advisories.some(known => known.id === item.id))];
    state.prepared = { tree, runnerHash, advisories, bundle: staged, installedVersion: selected.version, installedRevision: selected.revision, fingerprints: skillHashes(staged), lastCheck: (ports.now ?? Date.now)() };
    delete state.attempt;
    save(stateFile, state);
    return activate(state.prepared);
  } catch (error) {
    delete state.attempt;
    const attempts = Math.min((state.recovery?.attempts ?? 0) + 1, 10);
    state.recovery = { attempts, retryAt: now + Math.min(60_000 * 2 ** (attempts - 1), 21_600_000), error: error instanceof Error ? error.message : String(error) };
    state.recovery.paused = pause || /integrity|unsafe|missing release|incomplete release/.test(state.recovery.error);
    save(stateFile, state);
    const failure = report("failed");
    if (state.recovery.paused) delete failure.advisories;
    return failure;
  }
}
