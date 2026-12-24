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
