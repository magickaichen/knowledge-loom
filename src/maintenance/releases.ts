import { spawnSync } from "node:child_process";
import { userInfo } from "node:os";
import { isStableVersion } from "./version.js";
import fs from "node:fs";
import path from "node:path";
import { unzipSync } from "fflate";
import { createHash } from "node:crypto";
import { INTERFACE, RUNNER } from "./owner.js";
import { SKILLS } from "./bundle.js";

export interface Release { version: string; revision: string; published: boolean; prerelease: boolean; }
export interface ReleaseSource {
  list(): Promise<Release[]>;
  resolve?(release: Release): Promise<Release>;
  stage(release: Release, destination: string): Promise<void>;
}
function releaseMode(relative: string): number {
  return relative.endsWith("/scripts/knowledge-loom.mjs") ? 0o755 : 0o644;
}
const REPOSITORY = "magickaichen/knowledge-loom";
const API = `https://api.github.com/repos/${REPOSITORY}/`;

function trusted(file: string): boolean {
  const info = fs.lstatSync(file);
  return (info.uid === 0 || info.uid === process.getuid?.()) && !(info.mode & 0o022) &&
    (info.isDirectory() || info.isFile());
}

function client(): string | undefined {
  for (const prefix of ["/usr", "/opt/homebrew", "/usr/local"]) {
    const file = path.join(prefix, "bin/gh");
    if (!fs.existsSync(file)) continue;
    const binary = fs.realpathSync(file);
    if (binary !== file && !binary.startsWith(prefix + "/Cellar/gh/")) continue;
    const info = fs.statSync(binary);
    if (!info.isFile() || !(info.mode & 0o111)) continue;
    let current = binary;
    while (current !== "/" && trusted(current)) current = path.dirname(current);
    if (current === "/") return binary;
  }
}

function verifyOrigin(endpoint: string, value: unknown): void {
  const route = endpoint.split("?")[0]!.replace("git/ref/", "git/refs/");
  const matches = (item: unknown) => {
    if (!item || typeof item !== "object" || !("url" in item) || typeof item.url !== "string") return false;
    if (route !== "releases") return item.url === API + route;
    const prefix = API + "releases/";
    return item.url.startsWith(prefix) && /^\d+$/.test(item.url.slice(prefix.length));
  };
  if (!(route === "releases" ? Array.isArray(value) && value.every(matches) : matches(value))) {
    throw new Error("unsafe GitHub release origin");
  }
}

function authenticatedReader(home: string) {
  if (home !== userInfo().homedir) return;
  const config = path.join(home, ".config/gh");
  if (!fs.existsSync(path.join(config, "hosts.yml"))) return;
  const gh = client();
  if (!gh) return;
  for (const file of [home, path.dirname(config), config, path.join(config, "hosts.yml"), path.join(config, "config.yml")]) {
    if (fs.existsSync(file) && !trusted(file)) throw new Error("unsafe GitHub CLI configuration");
  }
  const run = (args: string[]): string => {
    const result = spawnSync(gh, args, {
      cwd: "/", encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
      timeout: 30_000, killSignal: "SIGKILL", maxBuffer: 32 * 1024 * 1024,
      env: { HOME: home, PATH: "/usr/bin:/bin", GH_CONFIG_DIR: config, GH_PROMPT_DISABLED: "1",
        GH_NO_UPDATE_NOTIFIER: "1", GH_NO_EXTENSION_UPDATE_NOTIFIER: "1", GH_PAGER: "cat" },
    });
    if (result.error || result.status !== 0) throw new Error("GitHub CLI " + args[0] + " failed");
    return result.stdout;
  };
  const status = run(["auth", "status", "--active", "--hostname", "github.com", "--json", "hosts",
    "--jq", 'if .hosts == {} then "missing" else .hosts["github.com"][0].state end']).trim();
  if (status === "missing") return;
  if (status !== "success") throw new Error("GitHub CLI authentication failed");
  return async (endpoint: string): Promise<unknown> => {
    const body = run(["api", "--hostname", "github.com", "--method", "GET", "repositories/1313505044/" + endpoint]);
    let value: unknown;
    try { value = JSON.parse(body); } catch { throw new Error("invalid GitHub CLI response"); }
    verifyOrigin(endpoint, value);
    return value;
  };
}

async function download(url: string): Promise<Uint8Array> {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000), headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`release request failed: HTTP ${response.status}`);
  if (!response.body) throw new Error("empty release response");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 32 * 1024 * 1024) throw new Error("release response exceeds 32 MiB");
      chunks.push(value);
    }
  } finally { await reader.cancel(); }
  return Buffer.concat(chunks);
}
async function json(endpoint: string): Promise<unknown> {
  return JSON.parse(Buffer.from(await download(`${API}${endpoint}`)).toString("utf8"));
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid release response");
  return value as Record<string, unknown>;
}
export class GitHubReleases implements ReleaseSource {
  private readonly json: typeof json;

  constructor(home: string) {
    this.json = authenticatedReader(home) ?? json;
  }

  async list() {
    const releases: Release[] = [];
    for (let page = 1; page <= 10; page++) {
      const data = await this.json(`releases?per_page=100&page=${page}`);
      if (!Array.isArray(data)) throw new Error("invalid release listing");
      for (const item of data) {
        const release = record(item);
        if (typeof release.tag_name !== "string" || (!release.tag_name.startsWith("v") || !isStableVersion(release.tag_name.slice(1)))) continue;
        releases.push({ version: release.tag_name.slice(1), revision: "", published: release.draft === false && typeof release.published_at === "string", prerelease: release.prerelease !== false });
      }
      if (data.length < 100) return releases;
    }
    throw new Error("release listing exceeds pagination limit");
  }

  async resolve(release: Release) {
    let reference = record(await this.json(`git/ref/tags/v${release.version}`));
    for (let depth = 0; depth < 8; depth++) {
      const object = record(reference.object);
      if (typeof object.sha !== "string" || !/^[a-f0-9]{40}$/.test(object.sha)) throw new Error("invalid release revision");
      if (object.type === "commit") return { ...release, revision: object.sha };
      if (object.type !== "tag") throw new Error("release tag does not point to a commit");
      reference = record(await this.json(`git/tags/${object.sha}`));
    }
    throw new Error("release tag nesting exceeds limit");
  }

  async stage(release: Release, destination: string) {
    if (!/^[a-f0-9]{40}$/.test(release.revision)) throw new Error("release must resolve to a specific revision");
    const prefix = `knowledge-loom-${release.revision}/`;
    const include = (relative: string) => relative === INTERFACE || relative === RUNNER || relative === "package.json" || relative === "data-integrity-advisories.json" || SKILLS.some(name => relative.startsWith(`skills/${name}/`));
    const commit = record(await this.json(`git/commits/${release.revision}`));
    const tree = record(commit.tree).sha;
    if (commit.sha !== release.revision || typeof tree !== "string" || !/^[a-f0-9]{40}$/.test(tree)) throw new Error("release tree mismatch");
    const listing = record(await this.json(`git/trees/${tree}?recursive=1`));
    if (listing.sha !== tree || listing.truncated !== false || !Array.isArray(listing.tree)) throw new Error("incomplete release tree");
    const expected = new Map<string, string>();
    for (const item of listing.tree) {
      const entry = record(item);
      if (typeof entry.path !== "string" || !include(entry.path) || entry.type === "tree") continue;
      if (entry.type !== "blob" || !["100644", "100755"].includes(String(entry.mode)) || typeof entry.sha !== "string") throw new Error("unsafe release entry");
      if (entry.mode !== "100" + releaseMode(entry.path).toString(8)) throw new Error("unsafe Git mode: " + entry.path);
      expected.set(entry.path, entry.sha);
    }
    let expanded = 0;
    const files = unzipSync(await download(`https://codeload.github.com/${REPOSITORY}/zip/${release.revision}`), {
      filter(file) {
        if (!file.name.startsWith(prefix)) return false;
        const relative = file.name.slice(prefix.length);
        if (!include(relative) || file.name.endsWith("/")) return false;
        if (relative.split("/").some((part) => part === ".." || part === "." || part.includes("\\"))) throw new Error("unsafe release path");
        expanded += file.originalSize;
        if (expanded > 64 * 1024 * 1024) throw new Error("expanded release exceeds 64 MiB");
        return true;
      },
    });
    for (const [name, contents] of Object.entries(files)) {
      const relative = name.slice(prefix.length);
      const blob = createHash("sha1").update(`blob ${contents.length}\0`).update(contents).digest("hex");
      if (expected.get(relative) !== blob) throw new Error(`release integrity mismatch: ${relative}`);
      expected.delete(relative);
      const target = path.join(destination, relative);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, contents, { flag: "wx" });
      fs.chmodSync(target, releaseMode(relative));
      if ((fs.statSync(target).mode & 0o777) !== releaseMode(relative)) throw new Error("unsafe installed mode: " + relative);
    }
    if (expected.size) throw new Error("missing release files");
  }
}
