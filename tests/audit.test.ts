import { execFileSync, spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { TestContext } from "node:test";
import YAML from "yaml";

import { auditVault, matchesPath } from "../src/knowledge-loom/audit.ts";
import { runDeclaredContentCheck } from "../src/knowledge-loom/content-checks.ts";
import { isUnknownRecord, loadVault, renderContract } from "../src/knowledge-loom/contract.ts";
import { copyFixture, FIXTURES, PACKAGE_ROOT, temporaryDirectory } from "./helpers.ts";

interface ContentCheckFixtureOptions {
  result?: unknown;
  exitCode?: number;
  rawOutput?: string | null;
  arguments_?: string[] | null;
  executable?: string;
}

function contentCheckFixture(t: TestContext, {
  result,
  exitCode = 0,
  rawOutput = null,
  arguments_ = null,
  executable = process.execPath,
}: ContentCheckFixtureOptions = {}): { root: string; registry: string; script: string } {
  const temporary = temporaryDirectory(t);
  const root = copyFixture("single-proactive", path.join(temporary, "vault"));
  const vault = loadVault(root);
  const contract = structuredClone(vault.contract);
  contract.content_checks = { adapter: "fictional-content-check" };
  fs.writeFileSync(vault.contractPath, renderContract(contract, vault.body));

  const script = path.join(temporary, "content-check.mjs");
  const outputExpression = rawOutput === null
    ? `JSON.stringify({ ...${JSON.stringify(result)}, root: process.argv[2] })`
    : JSON.stringify(rawOutput);
  fs.writeFileSync(
    script,
    `process.stdout.write(${outputExpression}); process.exitCode = ${exitCode};\n`,
  );

  const registry = path.join(temporary, "registry.yaml");
  fs.writeFileSync(
    registry,
    YAML.stringify({
      schema_version: 1,
      vaults: {},
      content_check_adapters: {
        "fictional-content-check": {
          executable,
          arguments: arguments_ ?? [script, "{vault_root}"],
        },
      },
    }),
  );
  return { root, registry, script };
}

test("clean fixtures have no errors", async () => {
  for (const name of ["single-proactive", "shared-explicit"]) assert.deepEqual(await auditVault(loadVault(path.join(FIXTURES, name))), []);
});

test("declared content checker passes inside the single audit", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  assert.deepEqual(await auditVault(loadVault(root), { registryPath: registry }), [
    {
      severity: "info",
      code: "content-check.fictional-content-check.passed",
      message: "content check passed (2026-08-12)",
      path: null,
      source: "content-check:fictional-content-check",
      validationDate: "2026-08-12",
    },
  ]);
});

test("declared content checker findings merge with source and line", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: {
      status: "fail",
      validationDate: "2026-08-12",
      findings: [
        {
          severity: "error",
          code: "content.tldr-item-count",
          message: "TL;DR has 2 top-level items; expected 3-5",
          path: "Projects/example.md",
          line: 12,
        },
      ],
    },
    exitCode: 1,
  });
  assert.deepEqual(await auditVault(loadVault(root), { registryPath: registry }), [
    {
      severity: "error",
      code: "content-check.fictional-content-check.content.tldr-item-count",
      message: "TL;DR has 2 top-level items; expected 3-5",
      path: "Projects/example.md",
      line: 12,
      source: "content-check:fictional-content-check",
      validationDate: "2026-08-12",
    },
  ]);
});

test("missing declared content checker is an audit error", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  fs.writeFileSync(registry, YAML.stringify({ schema_version: 1, vaults: {} }));
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.adapter-missing",
    ),
  );
});

test("built-in errors prevent content checker execution", async (t) => {
  const { root, registry, script } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  const marker = path.join(path.dirname(script), "checker-ran");
  fs.writeFileSync(
    script,
    `import fs from "node:fs"; fs.writeFileSync(${JSON.stringify(marker)}, "ran");\n`,
  );
  const vault = loadVault(root);
  const contract = structuredClone(vault.contract);
  contract.instruction_roots = ["missing.md"];
  fs.writeFileSync(vault.contractPath, renderContract(contract, vault.body));

  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "path.instruction-root",
    ),
  );
  assert.equal(fs.existsSync(marker), false);
});

const contentCheckErrorCases: Array<[string, ContentCheckFixtureOptions, string]> = [
  [
    "invalid JSON",
    { result: null, rawOutput: "not json" },
    "content-check.output",
  ],
  [
    "inconsistent exit status",
    { result: { status: "pass", validationDate: "2026-08-12", findings: [] }, exitCode: 1 },
    "content-check.exit-status",
  ],
];

for (const [name, setup, code] of contentCheckErrorCases) {
  test(`content checker reports ${name}`, async (t) => {
    const { root, registry } = contentCheckFixture(t, setup);
    assert.ok(
      (await auditVault(loadVault(root), { registryPath: registry })).some((item) => item.code === code),
    );
  });
}

test("unsupported adapter placeholders fail before execution", async (t) => {
  const { root, registry, script } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
    arguments_: ["{unknown}"],
  });
  const marker = path.join(path.dirname(script), "checker-ran");
  fs.writeFileSync(
    script,
    `import fs from "node:fs"; fs.writeFileSync(${JSON.stringify(marker)}, "ran");\n`,
  );
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.adapter-config",
    ),
  );
  assert.equal(fs.existsSync(marker), false);
});

test("content checker rejects a root mismatch", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    rawOutput: JSON.stringify({
      status: "pass",
      root: "/not/the/selected/vault",
      validationDate: "2026-08-12",
      findings: [],
    }),
  });
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.root",
    ),
  );
});

test("content checker rejects a relative root even when invoked from the vault", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    rawOutput: JSON.stringify({
      status: "pass",
      root: ".",
      validationDate: "2026-08-12",
      findings: [],
    }),
  });
  const originalCwd = process.cwd();
  process.chdir(root);
  try {
    assert.ok(
      (await auditVault(loadVault(root), { registryPath: registry })).some(
        (item) => item.code === "content-check.root",
      ),
    );
  } finally {
    process.chdir(originalCwd);
  }
});

test("content checker rejects impossible validation dates", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-99-99", findings: [] },
  });
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.output",
    ),
  );
});

test("content checker requires every finding to declare path or null", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: {
      status: "fail",
      validationDate: "2026-08-12",
      findings: [{ severity: "error", code: "missing-path", message: "missing path" }],
    },
    exitCode: 1,
  });
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.output",
    ),
  );
});

test("content checker rejects findings outside the vault", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: {
      status: "fail",
      validationDate: "2026-08-12",
      findings: [
        {
          severity: "error",
          code: "unsafe-path",
          message: "outside",
          path: "../outside.md",
        },
      ],
    },
    exitCode: 1,
  });
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.output",
    ),
  );
});

test("content checker rejects a finding through a symlink outside the vault", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: {
      status: "fail",
      validationDate: "2026-08-12",
      findings: [
        {
          severity: "error",
          code: "unsafe-symlink",
          message: "outside",
          path: "linked/outside.md",
        },
      ],
    },
    exitCode: 1,
  });
  const outside = temporaryDirectory(t);
  fs.symlinkSync(outside, path.join(root, "linked"), "dir");
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.output",
    ),
  );
});

test("content checker timeout becomes an audit finding", async (t) => {
  const { root, registry, script } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  fs.writeFileSync(script, "setTimeout(() => {}, 10_000);\n");
  assert.ok(
    (await runDeclaredContentCheck(loadVault(root), { registryPath: registry, timeoutMs: 20 })).some(
      (item) => item.code === "content-check.execution" && /timed out/.test(item.message),
    ),
  );
});

test("content checker timeout remains bounded when the checker handles SIGTERM", async (t) => {
  const { root, registry, script } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  fs.writeFileSync(
    script,
    'process.on("SIGTERM", () => {}); setTimeout(() => process.exit(0), 1_500);\n',
  );
  const started = Date.now();
  const findings = await runDeclaredContentCheck(loadVault(root), { registryPath: registry, timeoutMs: 300 });
  assert.ok(Date.now() - started < 1_000, "checker exceeded its timeout bound");
  assert.ok(
    findings.some((item) => item.code === "content-check.execution" && /timed out/.test(item.message)),
  );
});

test("content checker launch failure becomes an audit finding", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
    executable: path.join(temporaryDirectory(t), "missing-executable"),
  });
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.execution" && /could not start/.test(item.message),
    ),
  );
});

test("content checker output limit becomes an audit finding", async (t) => {
  const { root, registry } = contentCheckFixture(t, {
    rawOutput: "x".repeat(1024 * 1024 + 1),
  });
  assert.ok(
    (await auditVault(loadVault(root), { registryPath: registry })).some(
      (item) => item.code === "content-check.execution",
    ),
  );
});

test("metadata gap is reported", async (t) => {
  const root = copyFixture("shared-explicit", path.join(temporaryDirectory(t), "shared"));
  fs.writeFileSync(path.join(root, "Health", "sam.md"), "# Sam health\n");
  assert.ok((await auditVault(loadVault(root))).some((item) => item.code === "metadata.missing" && item.path === "Health/sam.md"));
});

test("focus limits are reported", async (t) => {
  const root = copyFixture("single-proactive", path.join(temporaryDirectory(t), "single"));
  const focus = path.join(root, "Projects", "current-focus.md");
  fs.writeFileSync(focus, fs.readFileSync(focus, "utf8").replace("\n## Waiting\n", "\n### 3. Hidden parallel task\n\n- **Next action:** Start another stream.\n\n## Waiting\n"));
  const findings = await auditVault(loadVault(root));
  assert.ok(findings.some((item) => item.code === "focus.max-top"));
  assert.ok(findings.some((item) => item.code === "focus.max-active"));
});

test("malformed optional focus settings do not hide limit findings", async (t) => {
  const root = copyFixture("single-proactive", path.join(temporaryDirectory(t), "single"));
  const vault = loadVault(root);
  const contract = structuredClone(vault.contract);
  assert.ok(isUnknownRecord(contract.focus_views));
  assert.ok(isUnknownRecord(contract.focus_views.work));
  contract.focus_views.work.require_start_here = "not-a-boolean";
  fs.writeFileSync(vault.contractPath, renderContract(contract, vault.body));
  const focus = path.join(root, "Projects", "current-focus.md");
  fs.writeFileSync(focus, fs.readFileSync(focus, "utf8").replace("\n## Waiting\n", "\n### 3. Hidden parallel task\n\n- **Next action:** Start another stream.\n\n## Waiting\n"));
  const findings = await auditVault(loadVault(root));
  assert.ok(findings.some((item) => item.code === "focus.max-top"));
  assert.ok(findings.some((item) => item.code === "focus.max-active"));
});

test("double-star patterns match zero or more directories", () => {
  assert.equal(matchesPath("Health/**/*.md", "Health/alex.md"), true);
  assert.equal(matchesPath("Health/**/*.md", "Health/history/alex.md"), true);
  assert.equal(matchesPath("Health/**/*.md", "People/alex.md"), false);
});

test("glob character classes match privacy and metadata paths", () => {
  assert.equal(matchesPath("Private/[ab].md", "Private/a.md"), true);
  assert.equal(matchesPath("Private/[ab].md", "Private/c.md"), false);
  assert.equal(matchesPath("Private/[a-c].md", "Private/b.md"), true);
  assert.equal(matchesPath("Private/[!a].md", "Private/b.md"), true);
  assert.equal(matchesPath("Private/[!a].md", "Private/a.md"), false);
  assert.equal(matchesPath("Private/[]].md", "Private/].md"), true);
  assert.equal(matchesPath("Private/[!]].md", "Private/a.md"), true);
  assert.equal(matchesPath("Private/[!]].md", "Private/].md"), false);
});

const symlinkEscapeCases: Array<[string, string]> = [
  ["AGENTS.md", "path.instruction-boundary"],
  ["INDEX.md", "path.navigation-boundary"],
  ["Projects/current-focus.md", "focus.boundary"],
  ["Projects/parser-project.md", "path.metadata-boundary"],
];

for (const [relative, findingCode] of symlinkEscapeCases) {
  test(`audit rejects symlink escape from ${relative}`, async (t) => {
    const temporary = temporaryDirectory(t);
    const root = copyFixture("single-proactive", path.join(temporary, "vault"));
    const target = path.join(root, relative);
    fs.rmSync(target);
    const outside = path.join(temporary, path.basename(target));
    fs.writeFileSync(outside, "---\nstatus: current\n---\n\n# Outside\n");
    fs.symlinkSync(outside, target);
    assert.ok((await auditVault(loadVault(root))).some((item) => item.code === findingCode && item.path === relative));
  });
}

for (const field of ["subjects", "navigation", "metadata_profiles", "history", "privacy", "focus_views"]) {
  test(`malformed ${field} reports errors instead of crashing`, async () => {
    const source = loadVault(path.join(FIXTURES, "single-proactive"));
    const contract = structuredClone(source.contract);
    contract[field] = [];
    const findings = await auditVault({ ...source, contract });
    assert.ok(findings.some((item) => item.severity === "error"));
  });
}

test("privacy pattern rejects a symlinked prefix outside the vault", async (t) => {
  const temporary = temporaryDirectory(t);
  const root = copyFixture("single-proactive", path.join(temporary, "vault"));
  const outside = path.join(temporary, "outside");
  fs.mkdirSync(outside);
  fs.symlinkSync(outside, path.join(root, "External"), "dir");
  const vault = loadVault(root);
  const contract = structuredClone(vault.contract);
  assert.ok(isUnknownRecord(contract.privacy));
  contract.privacy.never_track = ["External/**"];
  fs.writeFileSync(vault.contractPath, renderContract(contract, vault.body));
  assert.ok((await auditVault(loadVault(root))).some((item) => item.code === "path.privacy-boundary" && item.path === "External/**"));
});

test("a declared checker inspecting Git status cannot refresh the index", async (t) => {
  const { root, registry, script } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  fs.appendFileSync(script, 'import { execFileSync } from "node:child_process"; execFileSync("git", ["status", "--short"]);\n');
  execFileSync("git", ["init", "--quiet"], { cwd: root });
  execFileSync("git", ["add", "."], { cwd: root });
  const index = path.join(root, ".git/index");
  fs.utimesSync(path.join(root, "INDEX.md"), 1, 1);
  const before = fs.readFileSync(index);
  const findings = await auditVault(loadVault(root), { registryPath: registry });
  assert.ok(findings.some((item) => item.code === "content-check.fictional-content-check.passed"));
  assert.ok(before.equals(fs.readFileSync(index)), "checker refreshed the index");
});

function packagedAudit(root: string, registry: string, selection: NodeJS.ProcessEnv = {}) {
  const runner = path.join(PACKAGE_ROOT, "skills/audit-knowledge-vault/scripts/knowledge-loom.mjs");
  const result = spawnSync(process.execPath, [runner, "audit", ".", "--registry", registry, "--json"], { cwd: root, env: { ...process.env, GIT_INDEX_FILE: undefined, ...selection }, encoding: "utf8" });
  assert.equal(result.stderr, "");
  return { status: result.status, codes: (JSON.parse(result.stdout) as { code: string }[]).map((item) => item.code) };
}

function gitAuditFixture(t: TestContext) {
  const { root, registry, script } = contentCheckFixture(t, {
    result: { status: "pass", validationDate: "2026-08-12", findings: [] },
  });
  const marker = path.join(path.dirname(root), "checker-ran");
  fs.appendFileSync(script, `import fs from "node:fs"; fs.writeFileSync(${JSON.stringify(marker)}, "ran");\n`);
  const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=Example", "-c", "user.email=example@example.com", ...args], { cwd, encoding: "utf8" }).trim();
  git(root, "init", "--quiet");
  git(root, "add", ".");
  git(root, "commit", "-qm", "Initial");
  return { root, registry, marker, git };
}

test("packaged audit leaves split indexes untouched and skips the checker in both worktrees", (t) => {
  const { root, registry, marker, git } = gitAuditFixture(t);
  const linked = path.join(path.dirname(root), "linked");
  git(root, "worktree", "add", "--quiet", "--detach", linked);
  for (const cwd of [root, linked]) {
    git(cwd, "update-index", "--split-index");
    const directory = git(cwd, "rev-parse", "--absolute-git-dir");
    const shared = fs.readdirSync(directory).filter((name) => name.startsWith("sharedindex.")).map((name) => path.join(directory, name));
    assert.ok(shared.length);
    for (const file of shared) fs.utimesSync(file, 1577865600, 1577865600);
    const times = () => shared.map((file) => fs.statSync(file, { bigint: true }).mtimeNs);
    const before = times();
    const result = packagedAudit(cwd, registry);
    assert.deepEqual(times(), before);
    assert.equal(result.status, 1);
    assert.ok(result.codes.includes("git.split-index"));
    assert.equal(fs.existsSync(marker), false);
    git(cwd, "update-index", "--no-split-index");
    assert.equal(packagedAudit(cwd, registry).status, 0);
    assert.equal(fs.existsSync(marker), true);
    fs.unlinkSync(marker);
  }
});

test("packaged audit distinguishes non-Git, empty and undiscoverable repositories", (t) => {
  const home = temporaryDirectory(t);
  const root = copyFixture("single-proactive", path.join(home, "vault"));
  const registry = path.join(home, "registry.yaml");
  assert.deepEqual(packagedAudit(root, registry), { status: 0, codes: [] });
  execFileSync("git", ["init", "--quiet"], { cwd: root });
  const empty = packagedAudit(root, registry);
  assert.equal(empty.status, 0);
  assert.ok(empty.codes.includes("git.dirty"));
  fs.renameSync(path.join(root, ".git"), path.join(home, "unavailable"));
  fs.writeFileSync(path.join(root, ".git"), "gitdir: missing\n");
  const broken = packagedAudit(root, registry);
  assert.equal(broken.status, 1);
  assert.ok(broken.codes.includes("git.discovery-failed"));
});

test("packaged audit reports tracked private paths and fails closed on corrupt Git indexes", (t) => {
  const { root, registry, marker, git } = gitAuditFixture(t);
  fs.mkdirSync(path.join(root, ".secrets"));
  fs.writeFileSync(path.join(root, ".secrets/test"), "fictional");
  git(root, "add", "-f", ".secrets/test");
  const tracked = packagedAudit(root, registry);
  assert.equal(tracked.status, 1);
  assert.ok(tracked.codes.includes("privacy.tracked"));
  git(root, "config", "status.showUntrackedFiles", "invalid");
  const failedStatus = packagedAudit(root, registry);
  assert.equal(failedStatus.status, 1);
  assert.ok(failedStatus.codes.includes("git.status-failed"));
  assert.ok(failedStatus.codes.includes("privacy.tracked"));
  git(root, "config", "--unset", "status.showUntrackedFiles");
  fs.writeFileSync(path.join(root, ".git/index"), "broken");
  const corrupt = packagedAudit(root, registry);
  assert.equal(corrupt.status, 1);
  assert.ok(corrupt.codes.includes("git.tracked-files-failed"));
  assert.equal(fs.existsSync(marker), false);
});

test("packaged audit guards split submodules before recursive Git status", (t) => {
  const { root, registry, marker, git } = gitAuditFixture(t);
  const child = path.join(root, "child");
  git(root, "-c", "protocol.file.allow=always", "submodule", "add", "--quiet", root, "child");
  git(root, "commit", "-qm", "Add child");
  const parent = { GIT_INDEX_FILE: path.join(root, ".git/index") };
  const explicit = { ...parent, GIT_DIR: path.join(root, ".git"), GIT_WORK_TREE: root, GIT_COMMON_DIR: path.join(root, ".git") };
  const checkSplit = (moduleRoot: string) => {
    git(moduleRoot, "update-index", "--split-index");
    const directory = git(moduleRoot, "rev-parse", "--absolute-git-dir");
    const shared = path.join(directory, fs.readdirSync(directory).find((name) => name.startsWith("sharedindex."))!);
    fs.utimesSync(shared, 1577865600, 1577865600);
    for (const selection of [{}, parent, explicit]) {
      const result = packagedAudit(root, registry, selection);
      assert.equal(fs.statSync(shared).mtimeMs, 1577865600000, JSON.stringify(result));
      assert.equal(result.status, 1);
      assert.ok(result.codes.includes("git.split-index"));
      assert.equal(fs.existsSync(marker), false);
    }
    git(moduleRoot, "update-index", "--no-split-index");
    for (const selection of [{}, parent, explicit]) {
      assert.equal(packagedAudit(root, registry, selection).status, 0);
      assert.equal(fs.existsSync(marker), true);
      fs.unlinkSync(marker);
    }
  };
  checkSplit(child);
  git(child, "-c", "protocol.file.allow=always", "submodule", "add", "--quiet", root, "nested");
  git(child, "commit", "-qm", "Add nested module");
  const nested = path.join(child, "nested");
  checkSplit(nested);
  fs.writeFileSync(path.join(nested, ".git"), "gitdir: missing\n");
  const unavailable = packagedAudit(root, registry, explicit);
  assert.equal(unavailable.status, 1);
  assert.ok(unavailable.codes.includes("git.submodule-unavailable"));
  assert.equal(fs.existsSync(marker), false);
});

test("packaged audit respects a selected alternate parent index", (t) => {
  const { root, registry, marker } = gitAuditFixture(t);
  const selection = { GIT_INDEX_FILE: path.join(path.dirname(root), "alternate-index") };
  fs.copyFileSync(path.join(root, ".git/index"), selection.GIT_INDEX_FILE);
  fs.mkdirSync(path.join(root, ".secrets"));
  fs.writeFileSync(path.join(root, ".secrets/test"), "fictional");
  execFileSync("git", ["add", "-f", ".secrets/test"], { cwd: root, env: { ...process.env, ...selection } });
  const result = packagedAudit(root, registry, selection);
  assert.equal(result.status, 1);
  assert.ok(result.codes.includes("privacy.tracked"));
  assert.equal(fs.existsSync(marker), false);
  assert.equal(packagedAudit(root, registry).status, 0);
});
