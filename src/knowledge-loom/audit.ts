import fs from "node:fs";
import path from "node:path";

import { finding, isUnknownRecord, loadNoteFrontmatter, validateContractData } from "./contract.js";
import { runDeclaredContentCheck } from "./content-checks.js";
import { errorMessage } from "./errors.js";
import { checkFocusView, parseFocusView } from "./focus.js";
import { gitOutput, localGitEnvironment, submoduleGitEnvironment } from "./git.js";
import {
  canonicalPath,
  isVaultRelativePath,
  isWithin,
  resolveVaultPath,
  resolveVaultPatternPrefix,
  toPosixRelative,
} from "./pathing.js";
import type { Finding, FindingSeverity, LoadedVault } from "./types.js";

function escapeRegex(character: string): string {
  return /[\\^$.*+?()[\]{}|]/.test(character) ? `\\${character}` : character;
}

function globRegex(pattern: string, { characterClasses = true }: { characterClasses?: boolean } = {}): RegExp {
  let index = 0;
  let result = "^";
  while (index < pattern.length) {
    const character = pattern[index]!;
    if (character === "*") {
      if (pattern[index + 1] === "*") {
        index += 2;
        if (pattern[index] === "/") {
          index += 1;
          result += "(?:.*/)?";
        } else {
          result += ".*";
        }
        continue;
      }
      result += "[^/]*";
    } else if (character === "?") {
      result += "[^/]";
    } else if (character === "[" && characterClasses) {
      let close = index + 1;
      if (["!", "^"].includes(pattern[close] ?? "")) close += 1;
      if (pattern[close] === "]") close += 1;
      close = pattern.indexOf("]", close);
      if (close < 0) {
        result += "\\[";
      } else {
        let contents = pattern.slice(index + 1, close);
        let prefix = "";
        if (contents.startsWith("!")) {
          prefix = "^";
          contents = contents.slice(1);
        } else if (contents.startsWith("^")) {
          contents = `\\${contents}`;
        }
        let escapedContents = contents.replaceAll("\\", "\\\\").replaceAll("[", "\\[");
        if (escapedContents.startsWith("]")) escapedContents = `\\${escapedContents}`;
        result += `[${prefix}${escapedContents}]`;
        index = close;
      }
    } else {
      result += escapeRegex(character);
    }
    index += 1;
  }
  try {
    return new RegExp(`${result}$`);
  } catch (error) {
    if (!characterClasses) throw error;
    return globRegex(pattern, { characterClasses: false });
  }
}

export function matchesPath(pattern: string, candidate: string): boolean {
  return globRegex(pattern).test(candidate);
}

interface DeclaredFilesOptions {
  boundaryCode: string;
  boundaryMessage: string;
  missingCode: string;
  missingMessage: string;
}

function auditDeclaredFiles(root: string, values: unknown, {
  boundaryCode,
  boundaryMessage,
  missingCode,
  missingMessage,
}: DeclaredFilesOptions): Finding[] {
  if (!Array.isArray(values)) return [];
  const findings: Finding[] = [];
  for (const relative of values) {
    if (typeof relative !== "string" || !isVaultRelativePath(relative)) continue;
    const resolved = resolveVaultPath(root, relative);
    if (resolved === null) findings.push(finding("error", boundaryCode, boundaryMessage, relative));
    else if (!fs.statSync(resolved, { throwIfNoEntry: false })?.isFile()) findings.push(finding("error", missingCode, missingMessage, relative));
  }
  return findings;
}

function patternPrefix(patternValue: string): string[] {
  const parts: string[] = [];
  for (const part of patternValue.split("/")) {
    if (/[*?[\]]/.test(part)) break;
    parts.push(part);
  }
  return parts;
}

function walk(root: string): string[] {
  const result: string[] = [];
  if (!fs.existsSync(root)) return result;
  const visit = (current: string): void => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const candidate = path.join(current, entry.name);
      result.push(candidate);
      if (entry.isDirectory() && !entry.isSymbolicLink()) visit(candidate);
    }
  };
  if (fs.lstatSync(root).isDirectory() && !fs.lstatSync(root).isSymbolicLink()) visit(root);
  else result.push(root);
  return result;
}

function globPaths(root: string, patternValue: string): string[] {
  if (!/[*?[]/.test(patternValue)) {
    const candidate = path.join(root, ...patternValue.split("/"));
    return fs.existsSync(candidate) ? [candidate] : [];
  }
  const prefix = patternPrefix(patternValue);
  const searchRoot = path.join(root, ...prefix);
  return walk(searchRoot).filter((candidate) => matchesPath(patternValue, toPosixRelative(root, candidate)));
}

// Even rev-parse --shared-index-path freshens the shared file. Inspect only the
// worktree index for a reference to a shared file, ignoring obsolete sidecars.
function auditIndexLayout(root: string, env: NodeJS.ProcessEnv): "ordinary" | "split" | "unavailable" {
  const paths = gitOutput(root, ["rev-parse", "--absolute-git-dir", "--git-path", "index"], env);
  const [directory, indexPath, extra] = paths?.replace(/\r?\n$/, "").split(/\r?\n/) ?? [];
  if (!directory || !indexPath || extra !== undefined) return "unavailable";
  try {
    const shared = fs.readdirSync(directory).filter((name) => /^sharedindex\.(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(name));
    if (!shared.length) return "ordinary";
    const file = path.resolve(root, indexPath);
    if (!fs.lstatSync(file, { throwIfNoEntry: false })) return "ordinary";
    const index = fs.readFileSync(file);
    return shared.some((name) => index.includes(Buffer.from(name.slice("sharedindex.".length), "hex"))) ? "split" : "ordinary";
  } catch {
    return "unavailable";
  }
}

// Git status can descend into initialized submodules and open their indexes.
function inspectTrackedFiles(root: string, env = localGitEnvironment()): string[] | Finding {
  const layout = auditIndexLayout(root, env);
  if (layout === "split") return finding("error", "git.split-index", "Git checks incomplete: reading a split index would change its shared timestamp");
  if (layout === "unavailable") return finding("error", "git.index-unavailable", "Git checks incomplete: cannot verify the index layout");
  const output = gitOutput(root, ["ls-files", "--stage", "-z"], env);
  if (output === null) return finding("error", "git.tracked-files-failed", "Privacy check incomplete: cannot list tracked files");
  const tracked = new Set<string>();
  for (const entry of output.split("\0")) {
    if (!entry) continue;
    const relative = entry.slice(entry.indexOf("\t") + 1);
    tracked.add(relative);
    if (!entry.startsWith("160000 ")) continue;
    const child = resolveVaultPath(root, relative);
    if (!child || child === canonicalPath(root)) return finding("error", "git.submodule-boundary", "Git checks incomplete: invalid submodule path");
    if (!fs.existsSync(path.join(child, ".git"))) continue;
    const childEnv = submoduleGitEnvironment(root, env);
    const top = childEnv && gitOutput(child, ["rev-parse", "--show-toplevel"], childEnv)?.trimEnd();
    if (!childEnv || !top || canonicalPath(top) !== child) {
      return finding("error", "git.submodule-unavailable", "Git checks incomplete: cannot verify the submodule checkout");
    }
    const nested = inspectTrackedFiles(child, childEnv);
    if (!Array.isArray(nested)) return nested;
  }
  return [...tracked];
}

export async function auditVault(
  vault: LoadedVault,
  { registryPath }: { registryPath?: string | undefined } = {},
): Promise<Finding[]> {
  const findings = validateContractData(vault.contract);
  const { root, contract } = vault;

  findings.push(...auditDeclaredFiles(root, contract.instruction_roots ?? [], {
    boundaryCode: "path.instruction-boundary",
    boundaryMessage: "instruction root resolves outside the vault",
    missingCode: "path.instruction-root",
    missingMessage: "instruction root is missing",
  }));

  const navigation = isUnknownRecord(contract.navigation) ? contract.navigation : {};
  findings.push(...auditDeclaredFiles(root, navigation.entrypoints ?? [], {
    boundaryCode: "path.navigation-boundary",
    boundaryMessage: "navigation entrypoint resolves outside the vault",
    missingCode: "path.navigation",
    missingMessage: "navigation entrypoint is missing",
  }));

  const subjectConfig = isUnknownRecord(contract.subjects) ? contract.subjects : {};
  const subjectValues = Array.isArray(subjectConfig.values)
    ? subjectConfig.values.filter((value): value is string => typeof value === "string")
    : [];
  const subjects = new Set(subjectValues);
  const profiles = isUnknownRecord(contract.metadata_profiles) ? contract.metadata_profiles : {};
  const checked = new Set<string>();
  for (const [profileName, profile] of Object.entries(profiles)) {
    if (!isUnknownRecord(profile)) continue;
    const severity: FindingSeverity = profile.severity === "warning" ? "warning" : "error";
    const required = Array.isArray(profile.required)
      ? profile.required.filter((value): value is string => typeof value === "string")
      : [];
    const patterns = Array.isArray(profile.paths) ? profile.paths : [];
    for (const patternValue of patterns) {
      if (typeof patternValue !== "string" || !isVaultRelativePath(patternValue)) continue;
      if (resolveVaultPatternPrefix(root, patternValue) === null) {
        findings.push(finding("error", "path.metadata-boundary", `profile \`${profileName}\` path prefix resolves outside the vault`, patternValue));
        continue;
      }
      let paths;
      try {
        paths = globPaths(root, patternValue);
      } catch (error) {
        findings.push(finding("error", "metadata.pattern", `profile \`${profileName}\` has an unusable path pattern: ${errorMessage(error)}`, patternValue));
        continue;
      }
      for (const candidate of paths) {
        const relative = toPosixRelative(root, candidate);
        if (!isWithin(root, candidate)) {
          findings.push(finding("error", "path.metadata-boundary", `profile \`${profileName}\` matched a file outside the vault`, relative));
          continue;
        }
        if (!fs.statSync(candidate, { throwIfNoEntry: false })?.isFile() || path.extname(candidate).toLocaleLowerCase() !== ".md") continue;
        const key = `${profileName}\0${relative}`;
        if (checked.has(key)) continue;
        checked.add(key);
        const metadata = loadNoteFrontmatter(candidate);
        for (const field of required) {
          if (!Object.hasOwn(metadata, field)) findings.push(finding(severity, "metadata.missing", `profile \`${profileName}\` requires \`${field}\``, relative));
        }
        const subjectKey = Object.hasOwn(metadata, "owner") ? "owner" : Object.hasOwn(metadata, "subject") ? "subject" : null;
        const metadataSubject = subjectKey ? metadata[subjectKey] : undefined;
        if (subjectConfig.mode === "multiple" && subjectKey && (typeof metadataSubject !== "string" || !subjects.has(metadataSubject))) {
          findings.push(finding("error", "metadata.subject", `\`${subjectKey}\` is not declared in contract subjects`, relative));
        }
      }
    }
  }

  const privacy = isUnknownRecord(contract.privacy) ? contract.privacy : {};
  const neverTrack = Array.isArray(privacy.never_track) ? privacy.never_track : [];
  const validNeverTrack: string[] = [];
  for (const patternValue of neverTrack) {
    if (typeof patternValue !== "string" || !isVaultRelativePath(patternValue)) continue;
    if (resolveVaultPatternPrefix(root, patternValue) === null) {
      findings.push(finding("error", "path.privacy-boundary", "privacy path prefix resolves outside the vault", patternValue));
      continue;
    }
    validNeverTrack.push(patternValue);
  }

  const history = isUnknownRecord(contract.history) ? contract.history : {};
  const gitRoot = gitOutput(root, ["rev-parse", "--show-toplevel"])?.trim() ?? "";
  const isGit = Boolean(gitRoot) && canonicalPath(gitRoot) === canonicalPath(root);
  if (history.type === "git" && !isGit) findings.push(finding("error", "git.missing", "contract requires Git but root is not a Git repository"));
  if (history.type === "none" && isGit) findings.push(finding("warning", "git.unconfigured", "root is a Git repository but contract declares no history"));

  if (!isGit && fs.lstatSync(path.join(root, ".git"), { throwIfNoEntry: false })) {
    findings.push(finding("error", "git.discovery-failed", "Git checks incomplete: cannot resolve the repository root"));
  } else if (isGit || (gitRoot && contract.content_checks)) {
    const tracked = inspectTrackedFiles(root);
    if (!Array.isArray(tracked)) findings.push(tracked);
    else if (isGit) {
      const statusOutput = gitOutput(root, ["status", "--short"]);
      if (statusOutput === null) findings.push(finding("error", "git.status-failed", "Git checks incomplete: cannot inspect working tree status"));
      else if (statusOutput.trim()) findings.push(finding("info", "git.dirty", "working tree has uncommitted changes"));
      for (const relative of tracked) {
        for (const patternValue of validNeverTrack) {
          if (matchesPath(patternValue, relative)) findings.push(finding("error", "privacy.tracked", `tracked path matches privacy rule \`${patternValue}\``, relative));
        }
      }
    }
  }

  const focusViews = isUnknownRecord(contract.focus_views) ? contract.focus_views : {};
  for (const [name, value] of Object.entries(focusViews)) {
    const view = parseFocusView(value);
    if (!view || !isVaultRelativePath(view.path)) continue;
    findings.push(...checkFocusView(root, name, view));
  }
  if (!findings.some((item) => item.severity === "error")) {
    findings.push(...await runDeclaredContentCheck(vault, { registryPath }));
  }
  return findings;
}
