import fs from "node:fs";
import { spawnSync } from "node:child_process";

// flock belongs to the open file description shared with the helper. Keep the
// descriptor in the parent until the entire operation (or client session) ends.
export function admitWriter(root: string): number | undefined {
  const fd = fs.openSync(root, fs.constants.O_RDONLY | fs.constants.O_DIRECTORY | fs.constants.O_NOFOLLOW);
  const script = "import fcntl, sys\ntry: fcntl.flock(3, fcntl.LOCK_EX | fcntl.LOCK_NB)\nexcept BlockingIOError: sys.exit(75)";
  const lock = spawnSync("python3", ["-I", "-B", "-c", script], {
    stdio: ["ignore", "ignore", "pipe", fd], timeout: 5000,
  });
  if (lock.status === 0) return fd;
  fs.closeSync(fd);
  if (lock.status !== 75) throw new Error("session admission unavailable; check POSIX flock and Python 3");
  return undefined;
}

// A process snapshot can veto activation. It cannot exclude late readers.
// Native activation also needs identical discovery files and writer admission.
export function nativeIdle(): boolean {
  const result = spawnSync("/bin/ps", ["-axww", "-o", "pid=,comm=,args="], {
    encoding: "utf8", timeout: 5000, maxBuffer: 16 * 1024 * 1024,
  });
  if (result.status !== 0 || result.stderr || !result.stdout.trim()) return false;
  let self = false;
  for (const line of result.stdout.trim().split("\n")) {
    const row = /^\s*(\d+)\s+(.+)$/.exec(line);
    if (!row) return false;
    if (Number(row[1]) === process.pid) { self = true; continue; }
    if (/(?:^|[\s/])(?:orca|chatgpt|codex|claude)(?:[.\s/-]|$)|app-server|chrome-native-host|native-messaging-host/i.test(row[2]!)) return false;
  }
  return self;
}
