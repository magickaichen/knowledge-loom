import { execFileSync } from "node:child_process";

export function localGitEnvironment(base = process.env): NodeJS.ProcessEnv {
  return { ...base, GIT_OPTIONAL_LOCKS: "0", GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "" };
}

export function gitOutput(root: string, arguments_: string[], env = process.env): string | null {
  try {
    return execFileSync("git", ["-C", root, "-c", "core.fsmonitor=false", ...arguments_], {
      env: localGitEnvironment(env),
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
}

// Match Git's recursive status: clear repository selectors, retain command-line
// configuration and use the child's .git directory or gitfile for every probe.
export function submoduleGitEnvironment(parent: string, env: NodeJS.ProcessEnv): NodeJS.ProcessEnv | null {
  const names = gitOutput(parent, ["rev-parse", "--local-env-vars"], env)?.trim().split(/\r?\n/);
  if (!names?.includes("GIT_INDEX_FILE") || !names.includes("GIT_DIR") || !names.includes("GIT_WORK_TREE")) return null;
  const child = { ...env };
  for (const name of names) {
    if (name !== "GIT_CONFIG_PARAMETERS" && name !== "GIT_CONFIG_COUNT") delete child[name];
  }
  child.GIT_DIR = ".git";
  return child;
}
