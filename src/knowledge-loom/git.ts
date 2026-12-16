import { execFileSync } from "node:child_process";

export function localGitEnvironment(): NodeJS.ProcessEnv {
  return { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" };
}

export function gitOutput(root: string, arguments_: string[]): string | null {
  try {
    return execFileSync("git", ["-C", root, "-c", "core.fsmonitor=false", ...arguments_], {
      env: localGitEnvironment(),
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
}
