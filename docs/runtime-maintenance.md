# Codex and Claude Code maintenance routing

The shared-skills route gives both runtimes one installation owner and one device-local set of
release and vault observations. Setup installs an external command and user instructions independently
of the adopted skill release. Actual access calls that command, including access later in a session.
Session startup only exposes the route; it performs no release lookup or vault fetch.

## Preview and configure

Build from a trusted checkout with `npm ci && npm run build:maintenance`. Start with:

```sh
node dist/maintenance.cjs setup --source /path/to/matching-source
```

Read the runtime versions, installation paths, duplicates, plugin ownership, and proposed configuration.
The source must match all existing ordinary skills, including their local file modes and extra files.
For an old installation, provide its matching release checkout; the external command comes from the
new build and works even when the old skill has no maintenance instructions. For a fresh installation,
setup creates the four skills from the supplied source. Prerelease and uncommitted development
sources are for isolated testing; use trusted published sources for real installation.

Apply the preview with `--apply`. When duplicates exist, explicitly add `--migrate`:

```sh
node dist/maintenance.cjs setup --source /path/to/matching-source --apply --migrate
```

Setup adopts `.agents/skills`, links Claude's four skill paths to that owner, and migrates existing
Codex-specific ordinary copies to the same owner. Codex discovers shared skills directly. Independent
ordinary duplicates must match the source before migration. Local changes stop setup before adoption.
Existing shared aliases are already one owner and need no duplicate migration.

For Claude, `--migrate` disables only enabled `knowledge-loom@…` entries in user settings; its plugin
cache and installation-manager records stay intact for recovery. Other plugins and settings remain.
Codex native-plugin configuration requires explicit migration through its plugin manager before
setup can proceed. Plugin-linked ordinary skills require owner migration too; setup never edits a
versioned plugin cache. Project-scoped, managed enterprise, and custom runtime-home installations
are outside automatic user-home discovery: remove/disable their Knowledge Loom owner explicitly
before adopting this route. Do not enable an additional owner afterward.

Setup preserves original configuration text in `~/.local/share/knowledge-loom/runtime-backups/`.
It appends a bounded managed block to user `AGENTS.md` / `CLAUDE.md`, or rewrites an existing block
in place to the current routing text, and adds SessionStart and UserPromptSubmit commands to Codex
`hooks.json` / Claude `settings.json`. One generator produces both the managed block and the
SessionStart routing text, so the two stay identical. Claude also receives a
`Read|Skill` PreToolUse hook.
Unrelated instruction text is preserved byte for byte;
JSON retains unrelated values. Configuration symlinks require explicit owner migration. Repeating
setup is idempotent. Previously bootstrapped runtime-specific targets remain tracked by the same
maintenance owner when shared targets are added. A busy coordinator stops configuration; retry
after its writer finishes. Directory symlinks escaping the selected home are rejected, and a
configuration change observed during setup stops replacement so the new text is preserved. Inspect the preview again after any local change.

`configured` means the installed external command passed its local hook self-check. It does **not**
mean an active runtime has loaded the new configuration. Start or resume a runtime as supported by
that runtime, approve hook trust if required, and verify an actual route call before treating the
cooperative route as active. Codex records hook trust per `hooks.json` entry in `config.toml`
`hooks.state`, so its first interactive start after setup asks the user to trust the new
SessionStart and UserPromptSubmit commands. Approve both so the startup routing text and the
applicability notice reach the session. Managed policy, disabled hooks, or an already loaded instruction snapshot
can prevent activation. Setup does not override them or force an active session to restart.

## Applicability notice

When automatic applicability selects a vault for the hook event's `cwd`, both runtimes receive an
**applicability notice**: appended after the routing block at SessionStart, and alone on every
UserPromptSubmit. The notice names the vault ID, canonical root, and selection source (ancestor
contract or registry association, including the main-checkout equivalent of a linked worktree),
and prompts `use-knowledge-vault` for automatic substantive work without an active entry. Each prompt recomputes the notice from its own
`cwd` and the current registry, so a directory change or registry edit takes effect on the next
prompt. The hook keeps no session state.

Computing the notice reads only the registry and the selected contract; it makes no network call,
vault access, or note read. Without an applicable vault, UserPromptSubmit returns `{}` and
SessionStart returns the routing block alone. An unreadable registry, invalid contract, or any other
resolution error yields the same output, so the notice never blocks a prompt. The notice is a
reminder; the probe and route remain authoritative for vault selection.

## Upgrade from 0.10.1

Keep contract schema version 1. Identify the installation by its external executable,
managed instructions and hooks as well as its skills. A 0.10.0 command can still own
0.10.1 skills. It lacks `--operation read-only`, and even a Claude Read can trigger a
fetch. Old routes can fast-forward or push without review even after rejecting an update.

**Before upgrading**, stop both clients' sessions, jobs and hooks, including Claude
PreToolUse for Read and Skill. Stop other installers. Back up the external command,
maintenance state, current pointer, skill links and targets, both clients' configuration
and instruction files. Preserve local edits and link destinations.

**Standalone skills** without a maintenance owner can be upgraded individually. Replace
each installed skill through its original manager, verify its canonical directory and
bundled runner, then reload it in a fresh session. Test on a synthetic vault before
resuming. Never replace individual skills in a shared installation.

**Shared installation** owners run setup once for both clients outside any vault. Set
`new_executable` to the trusted 0.11.0 command and `old_source` to the source matching
the installed skills. Use the same absolute Node executable as the hooks. Compare
`node -p process.execPath` with their commands. If the path changed, keep callers
stopped until you retire the old Loom commands and verify the replacements. Preserve
unrelated hooks and settings.

Preview first. Apply only the reviewed configuration, following the duplicate migration
procedure above if needed.

```sh
owner="$HOME/.local/share/knowledge-loom/maintenance.cjs"
node "$new_executable" setup --source "$old_source"
```

```sh
node "$new_executable" setup --source "$old_source" --apply || exit 1
cmp "$new_executable" "$owner" || exit 1
node "$owner" runtime-status
```

**Before switching skills**, require `configured` and check the files directly.

- In `~/.codex/AGENTS.md` and `~/.claude/CLAUDE.md`, verify one managed block each,
  with local first access and `--governed` for the matching runtime and owner.
- Check `~/.codex/hooks.json` and `~/.claude/settings.json`. Require exactly one
  working Loom command per enabled event, with no stale copies. Check SessionStart
  and UserPromptSubmit in each client and Claude PreToolUse for `Read|Skill`.
  Verify the Node path, owner, home and runtime in each command.

On interruption, a missing or duplicate command, or `routing-incomplete`, keep both
clients stopped. Resolve stale entries, repeat preview and complete setup, then repeat
these checks before running `use`. Setup alone preserves the adopted skills.

With separate update permission, run `node "$owner" use` once for the shared installation.
Repeat the executable comparison, `runtime-status` and file checks. Verify version 0.11.0,
the intended revision and both clients' canonical paths to the same four skills. Neither
`configured`, `updated` nor exit 0 proves a complete migration. In fresh sessions with
only a synthetic vault, verify local first access, refusal of ungoverned sync and an
authorized operation in each client before resuming jobs.

The old updater rejects the new package before activation. A missing legacy
`references/contract-schema.md` during staging is expected for this transition. Do not
copy the file back, replace managed links or run an old setup over the new owner.
After setup, wait for `recovery.retryAt` on backoff or the next due check on `not-due`.
An explicitly authorized `use --pin 0.11.0` schedules a check and changes persistent policy.
Restore the intended pin only with approval. A rollback to old skills leaves the new owner
in place. Keep work paused because old runners cannot issue evidence. Repair incomplete
configuration by repeating preview and setup with the trusted executable. Never assume a
failed or interrupted install has stopped old sessions. Restoring the old executable
also restores its ungoverned transfer behavior. If you must roll back, preserve uncommitted
work and configuration backups, stop automated callers and restrict access to explicit
local reads until the new setup and verification succeed again.

## Migrate access and sync scripts

On a selected vault, old plain `access` and `sync` calls that exited 0 now exit 2 without
matching governance evidence. This includes `--json`. A governance refusal writes a
diagnostic to stderr and leaves stdout empty. Check the exit status before decoding JSON.
Stop scheduled jobs on failure and report the diagnostic. For these skill commands,
exit 0 with `--json` returns one JSON object. Inspect `status` before proceeding.

| Command | Result and retry |
| --- | --- |
| `access --status` or `sync --status` | Local only. Exit 0 can report `unverified`. Correct input errors (exit 2) and repeat the same query. |
| Authorized `access` | Check for `current`, `integrated` or a deferred check. Respect backoff and renew evidence before retrying. |
| Authorized `sync` | Check for `synchronized`. Preserve pending work, inspect failures and review any resolution before issuing fresh evidence. |

Managed routes return separate release and vault states. Missing authority for a requested
mutation exits 1. A paused route can exit 0. Never substitute a status query for a failed action.

If a directory and ID conflict, choose one explicitly. With an absolute `registry`, use
`node "$runner" resolve --id "$id" --registry "$registry"` or pass an absolute directory
instead of `--id "$id"`. Use the returned canonical root throughout. After reviewing the
contract and instruction roots, confirm subject and view permissions before reading content.
For example, with both choices supplied by the user, run
`node "$runner" focus "$root" --registry "$registry" --subject "$subject" --view "$view"`.
Stop on a mismatch or missing choice. Do not infer a subject from a unique view.

Review the intended Git destinations and issue fresh evidence immediately before each authorized command.
Set `runner`, `root` and `registry` in a POSIX shell. Leave `state_dir` unset for the default,
or set it to the same absolute directory outside the checkout and Git directory for the entire
operation. Pass action flags to `reviewed`. Only `vault_command` adds the state directory, including
for local status checks.

```sh
session="codex/$(uuidgen)"
vault_command() {
  if [ -n "${state_dir:-}" ]; then set -- "$@" --state-dir "$state_dir"; fi
  node "$runner" "$@" --registry "$registry" --json
}
reviewed() {
  operation=$1
  shift
  evidence=$(node "$runner" govern "$root" --registry "$registry" --session "$session" \
    --operation "$operation" "$@") || return
  vault_command "$operation" "$root" --session "$session" --governed "$evidence" "$@"
}
reviewed access
vault_command access "$root" --status
# After a separately authorized, audited commit
reviewed sync
vault_command sync "$root" --status
# Only after reviewing the returned evidence and preparing a resolution
reviewed sync --resolution "$decision"
```

Use these standalone commands only without managed routing. Managed callers use the route
below instead. Recheck authority before each retry and regenerate the snapshot. Changes to
branch, fetch URL, push URLs, configuration action or resolution invalidate earlier evidence.

Managed operations hold the installation lock before acquiring the vault lock. Each wait is
bounded. If release or advisory state cannot be confirmed, `maintenance-paused` preserves
read-only access. Wait for the owner to finish or restore the installation outside vault work.
On `governance-required`, reload the current skill and governing files even if another caller
installed the update. Reconfirm policy and retry with fresh evidence.

## Strict read-only work

For an audit, standalone probe or resolution, or an explicit read-only request, add
`--operation read-only` to every skill and project route from the first call through activation.
Keep the same selector and registry. For example, before invoking the audit skill:

```sh
node "$HOME/.local/share/knowledge-loom/maintenance.cjs" route --runtime codex --mode skill --operation read-only
```

Use only `access --status` for inbound status. A read-only result compares local HEAD with a
previous observation. A stale observation or a missing check cannot establish remote currency.
Use only trusted offline, read-only checkers and Git configuration. The runner disables optional
Git writes and Git transport for audit checks. It cannot sandbox arbitrary external programs.
Git can update a shared index timestamp even with optional writes disabled. An active split
index in the checkout or an initialized submodule therefore stops the audit with
`git.split-index`. Failed Git inspection also leaves the audit incomplete. In either case the
runner exits with an error before calling a declared checker. Keep the checkout unchanged.
The route reads cached advisories without taking maintenance locks or recovering interrupted
updates. Assess them in memory, pause affected work and leave any pending assessment unresolved.
Read-only routes reject `--advisory-assessment` even when the file matches the current evidence.
Keep setup, status recovery, refresh and sync outside this operation. An authorized access route may
fetch, install or fast-forward even when no note edits were requested.

Existing shared installations need **both** updated skills and the external command. Outside
read-only work, preview and apply setup from the patched build using the matching installed
source above. Update older skills through authorized release maintenance. Verify the external
`--help` lists `read-only`, both managed blocks contain the flag, and the updated audit runner
is installed. Start fresh sessions to verify the loaded instructions and hooks. Until then,
stop strict work before invoking legacy routes or tools. A bundle update alone leaves old hooks
and routing instructions active. No vault contract migration is required.

## Actual access and publication

User instructions and startup context direct both runtimes to call the external command before
retrieval. Claude's native `Read` tool observes local state through PreToolUse when its canonical
file belongs to the vault selected by the hook's project cwd and the effective registry (explicit option, environment, then home default).
Unrelated reads and symlinks outside
that vault do nothing. The native `Skill` tool checks the four exact Knowledge Loom skill names,
including standalone invocation without a selected vault. Both hooks stay read-only because
tool input alone cannot establish user intent.
The Skill hook reads only local release information;
the explicit route handles vault selection and access after the skill resolves its arguments.
The hook returns separate release/vault
state and leaves normal runtime permission checks intact. A busy writer or unavailable remote
returns context while preserving authorized local reads. Invalid authority or a thrown maintenance
error denies the read with its diagnostic. Verified advisories remain in the returned context; the explicit route handles
operation assessment before vault mutation. Contract-authorized local reads remain available. Shell reads and namespaced plugin skills still require the explicit cooperative route.
The two explicit access branches are:

```sh
node "$HOME/.local/share/knowledge-loom/maintenance.cjs" route --runtime codex --mode skill
node "$HOME/.local/share/knowledge-loom/maintenance.cjs" route --runtime claude --mode project
```

Both calls default to local observation. Use `--operation read-only` explicitly on first contact.
Pass the same absolute registry throughout. For a selected vault, read all governing files and
follow [Prepare inbound access](../references/protocol.md#prepare-inbound-access). After approval,
a Codex project call looks like this (use a fresh session per request and fresh evidence each attempt).

```sh
session="codex/$(uuidgen)"
evidence=$(node "$runner" govern "$root" --registry "$registry" --session "$session" --operation access) &&
node "$HOME/.local/share/knowledge-loom/maintenance.cjs" route --runtime codex --mode project \
  --selector "$root" --registry "$registry" --session "$session" --governed "$evidence" --operation access
```

Use `claude/` with Claude. For publication, change both operations to sync. Renew evidence for
every retry. Inspect release and vault separately. On `updated`, reload the canonical skill,
contract and all instruction roots before retrying. On `integrated`, reread governance before retrieval.

Run the route at every actual access, including later accesses in a continuing session. The shared
coordinator performs at most one due release observation per elapsed seven days and a vault check
per elapsed 24 hours. Failed observations retain their own bounded backoff. Ordinary conversation,
SessionStart, UserPromptSubmit, and unrelated hook events make no Knowledge Loom maintenance network
calls. Runtime telemetry, model requests, and plugin-manager traffic are separate from maintenance.

For `sync.mode: git-remote-push`, after an authorized audited focused commit, call the route with
`--operation sync`. A rejected push reaches immediate reconciliation despite today's access cache.
For evidence requiring judgment, the **active authorized runtime** reads the common ancestor and both
sides under [the synchronization rules](../references/synchronization.md). Submit an evidence-backed
resolution with `--operation sync --resolution PATH`. No background agent or model is launched.
Continue declared backup adapters and report their independent result. Lifecycle-hook providers
remain external.

## Status, recovery, and boundaries

Release `installedVersion` is the disk version. `loadedVersion` remains `unknown` unless the session
can substantiate `--loaded-version VERSION`; an on-disk version is not loaded-version evidence.
Routine updates do not require restart. When a verified advisory exists, the route returns
`advisory-assessment-required` **before** access/integration or publication. The active authorized
runtime assesses whether this operation is affected. For ordinary access or sync, copy the returned
`assessmentRequest` to a JSON file and add `proceed` and an evidence-backed `rationale`; retry with `--advisory-assessment PATH`.
Use `proceed: true` only for an unaffected operation. A false decision returns `advisory-paused`.
The decision is bound to the canonical vault, operation, installed/loaded versions, and digest of
the exact advisory evidence. A different operation or changed evidence requires another assessment.
Local contract-authorized reads remain available while the mutating route is paused. A version gap
alone is not an advisory.

`runtime-status --home PATH` reports route configuration and installed state without a release lookup
or vault fetch. `automaticMaintenance: false` means actual runtime activation still needs verification;
a caller-supplied runtime name is not evidence of model-driven execution.

Remote failure leaves local reads, authorized edits, and commits available, with durable pending sync.
Use the same publication route after the bounded retry interval, or the explicit resolution path when
there is reconciliation evidence. [Pending sync](pending-sync.md) describes isolated evidence and
recovery. [Release maintenance](release-maintenance.md) describes pins, collision recovery, and atomic
bundle updates. Preserve backups and operational state when diagnosing a failure. Re-running setup
can complete missing links/configuration after an interruption; it never deletes a conflicting backup.
Restore original files only after inspecting current changes and disabling the route, using the
preserved original text/skill directories. Never overwrite local edits with a blanket restore.

This is a cooperative **external command boundary**, not universal read interception. Arbitrary shell
reads, direct legacy CLI calls, disabled hooks, hosted tools, and opt-out tool paths can bypass it.
Read-only `probe`, `resolve`, and `audit` remain read-only. User instructions are the persistent route;
SessionStart is a redundant reminder; the applicability notice accelerates the applicability
decision without becoming a dependency; Claude PreToolUse covers only the native access paths above. No automatic hot-reload or
loaded-skill-version introspection is claimed. See the [runtime verification record](runtime-verification.md)
for exercised versions, capabilities, and untested paths.

All installer and runtime experiments support `--home PATH`. In tests, also set `HOME`, `CODEX_HOME`,
and `CLAUDE_CONFIG_DIR` to that temporary home so runtime configuration, discovery, and observations
remain isolated. Use synthetic vaults and a temporary remote; do not test migration against a private vault.

The runtime **tool environment** must include Git on `PATH`; a logged-in runtime control process
can have a different environment from its shell tools. `Git executable unavailable on the runtime
tool PATH` means to restore that dependency, not remove a vault lock. For isolated Codex tests with
`shell_environment_policy.inherit="none"`, explicitly set a tool PATH containing Git. Keep normal
sandbox permissions; add only the test-owned vault and its Git metadata when write access is needed.
