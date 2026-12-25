import { spawnSync, type SpawnSyncOptionsWithStringEncoding } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { userInfo } from "node:os";
import { join, dirname } from "node:path";

export function githubGrant(root: string): string {
  const stat = fs.statSync(root, { bigint: true });
  return createHash("sha256").update(JSON.stringify(["github-curl-v1", root, String(stat.dev), String(stat.ino), String(stat.birthtimeNs)])).digest("hex");
}

function trusted(file: string, directory: boolean, system = false): boolean {
  const info = fs.lstatSync(file);
  return (info.uid === 0 || (!system && info.uid === process.getuid?.())) && !(info.mode & 0o022) &&
    (directory ? info.isDirectory() : info.isFile() && !!(info.mode & 0o111));
}

function client(): string | undefined {
  for (const prefix of ["/usr", "/opt/homebrew", "/usr/local"]) {
    const file = join(prefix, "bin/gh");
    if (!fs.lstatSync(file, { throwIfNoEntry: false })) continue;
    const binary = fs.realpathSync(file);
    if (binary !== file && !binary.startsWith(prefix + "/Cellar/gh/")) throw new Error("unsafe GitHub CLI location");
    for (let current = binary; current !== "/"; current = dirname(current)) {
      if (!trusted(current, current !== binary)) throw new Error("unsafe GitHub CLI permissions");
    }
    return binary;
  }
}

function loginConfig(home: string): string | undefined {
  if (home !== userInfo().homedir) throw new Error("GitHub authorization requires the OS account home");
  const config = join(home, ".config/gh");
  for (const dir of [home, dirname(config), config]) {
    if (!fs.lstatSync(dir, { throwIfNoEntry: false })) return;
    if (!trusted(dir, true)) throw new Error("unsafe GitHub CLI configuration");
  }
  for (const name of ["config.yml", "hosts.yml"]) {
    const info = fs.lstatSync(join(config, name), { throwIfNoEntry: false });
    if (!info && name === "config.yml") continue;
    if (!info) return;
    if (!info.isFile() || info.nlink !== 1 || info.uid !== process.getuid?.() || (info.mode & 0o077)) throw new Error("unsafe GitHub CLI configuration");
  }
  return config;
}

// Only gh writes the pipe and only curl consumes it. Check the producer's exit
// and byte count before starting curl so a failed lookup cannot send a request.
export const transport = String.raw`
import array, fcntl, os, resource, signal, subprocess as sp, sys, termios
resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
gh, account, endpoint = sys.argv[1:]
curl = "/usr/bin/curl"
null = sp.DEVNULL
def deadline(*args):
    raise TimeoutError()
signal.signal(signal.SIGALRM, deadline)
signal.alarm(40)
def check():
    current = sp.check_output([gh, "config", "get", "user", "--host", "github.com"], stdin=null, stderr=null, timeout=4)
    if current.strip() != account.encode():
        sys.exit(2)
check()
read, write = os.pipe()
try:
    sp.run([gh, "auth", "token", "--hostname", "github.com", "--user", account],
           stdin=null, stdout=write, stderr=null, check=True, timeout=5)
finally:
    os.close(write)
size = array.array("i", [0])
fcntl.ioctl(read, termios.FIONREAD, size)
if not 2 <= size[0] <= 4096:
    sys.exit(3)
check()
cmd = [curl, "-q", "--silent", "--fail", "--proto", "=https", "--globoff", "--proxy", "",
       "--request", "GET", "--max-redirs", "0", "--max-time", "25", "--max-filesize", "33554432",
       "--variable", "key@-", "--expand-header", "Authorization: Bearer {{key:trim:url}}",
       "--include", "--url", "https://api.github.com/repositories/1313505044/" + endpoint]
with sp.Popen(cmd, stdin=read, stdout=sp.PIPE, stderr=null, bufsize=0, env={"PATH": "/usr/bin:/bin"}) as child:
    os.close(read)
    try:
        if child.stdout.readline(128).split()[1:2] != [b"200"]:
            sys.exit(4)
        budget = 65536
        while budget:
            line = child.stdout.readline(budget)
            if not line:
                sys.exit(4)
            if line in (b"\r\n", b"\n"):
                break
            budget -= len(line)
        else:
            sys.exit(4)
        remaining = 33554432
        while True:
            block = child.stdout.read(65536)
            if not block:
                break
            remaining -= len(block)
            if remaining < 0:
                sys.exit(4)
            sys.stdout.buffer.write(block)
        if child.wait(timeout=2):
            sys.exit(4)
    finally:
        if child.poll() is None:
            child.kill()
check()
`;

export function githubReader(home: string) {
  const gh = client();
  if (!gh) return;
  const config = loginConfig(home);
  if (!config) return;
  const python = fs.realpathSync("/usr/bin/python3"), curl = "/usr/bin/curl";
  const options: SpawnSyncOptionsWithStringEncoding = {
    cwd: "/", encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], killSignal: "SIGKILL",
    timeout: 5000, maxBuffer: 4096,
    env: { HOME: home, PATH: "/usr/bin:/bin", GH_CONFIG_DIR: config, GH_PROMPT_DISABLED: "1",
      GH_NO_UPDATE_NOTIFIER: "1", GH_NO_EXTENSION_UPDATE_NOTIFIER: "1", GH_PAGER: "cat" },
  };
  if (!["darwin", "linux"].includes(process.platform) || dirname(python) !== "/usr/bin" ||
      !trusted("/usr/bin", true, true) || !trusted(python, false, true) || !trusted(curl, false, true) ||
      spawnSync(curl, ["-q", "--variable", "probe=test", "--expand-header", "X-Test: {{probe:trim:url}}", "--version"], options).status !== 0) {
    throw new Error("GitHub checks require supported system curl and Python");
  }
  const login = spawnSync(gh, ["config", "get", "user", "--host", "github.com"], options);
  const account = login.stdout?.trim();
  if (login.status !== 0 || !account || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/.test(account)) throw new Error("cannot confirm GitHub login; check gh or revoke GitHub access in setup");
  return (endpoint: string): unknown => {
    if (!/^(?:releases\?per_page=100&page=(?:[1-9]|10)|git\/ref\/tags\/v[0-9]+\.[0-9]+\.[0-9]+|git\/(?:tags|commits)\/[a-f0-9]{40}|git\/trees\/[a-f0-9]{40}\?recursive=1)$/.test(endpoint)) throw new Error("unsafe GitHub endpoint");
    if (loginConfig(home) !== config || client() !== gh) throw new Error("GitHub configuration changed");
    const result = spawnSync(python, ["-I", "-B", "-c", transport, gh, account, endpoint],
      { ...options, timeout: 45000, maxBuffer: 32 * 1024 * 1024 });
    if (result.error || result.status !== 0) throw new Error("GitHub request failed; check active login, system tools and rate limits before retrying");
    try { return JSON.parse(result.stdout); } catch { throw new Error("invalid GitHub response"); }
  };
}
