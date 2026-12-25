# Codex and Claude Code maintenance routing

## Project overrides

A managed route, hook or `runtime-status --runtime codex|claude` checks the explicit
client against the registration and its host session identifier. Missing or conflicting
identifiers keep both clients' overrides in scope. Session identifiers are cooperative
signals. They cannot authenticate a process that controls its own environment.

For Codex, a private project `.claude/settings.local.json` may contain an empty object,
a simple language preference or only Claude allow rules for recognized tools,
with or without arguments. Codex does not load those rules. Loom never executes them or imports
their permissions. The exception requires an intact installation, skill links and
registration. Claude still stops at all checked project settings, including empty
or comment-only `.codex/config.toml` files. Other settings,
hooks, shared skill overrides and unsafe files still stop the operation. Loom defers
shared activation and skips native startup maintenance when it accepts a peer setting.
The `session` wrapper and standalone `use` check both clients.

For native installations on 0.12.1 or 0.12.2, first [pin 0.12.3](release-maintenance.md)
and verify activation. Remove the pin before the explicit upgrade below.

## Upgrade from 0.12.3

The protocol changed in all four skills. Native maintenance leaves this release staged.
Use a verified v0.13.0 release checkout with the original file modes in a neutral directory.
Match the installed directory permissions in the private source copy and use the same umask
as the original installation. Leave installed permissions unchanged.
Finish active work and back up the installation, links, client settings, instructions and hook
trust together as described below. Older installations should first upgrade to 0.12.3.

Preview with the same Node executable and options you intend to apply. The example preserves
native maintenance and an existing GitHub metadata grant. Omit `--github-metadata` if you have
no grant. For manual maintenance replace `--native-maintain` with `--wait-idle`. For supervised
installations preserve the existing supervision options and add `--wait-idle`.

```sh
node managed/maintenance.cjs setup --source "$PWD" --migrate --native-maintain --github-metadata
```

Check the four skill links, settings, hook decisions and grants against the backup. Stop if
they differ. With clients idle, repeat the same command with `--apply`. The migration checks
both skill trees and requires an idle window. A pin to a different release blocks the switch.
Verify `runtime-status` and both route modes in fresh clients. Keep the matched backup for
offline rollback. The next release check verifies the installed revision.

## Upgrade from 0.12.0

Use a verified **0.12.3 release checkout** and its own runner even if the installed
route refuses to start. Keep a private backup of the entire shared installation,
skill links, user instructions, hook settings and matching trust records, including
ownership and modes. Use the original Node executable and Python 3.11+ with tomllib.
Run from the checkout root outside any project with local overrides.

```sh
node managed/maintenance.cjs setup --source "$PWD" --migrate
```

Inspect the proposed files locally. Compare `hookReview.decisions` with the original
commands, events and matchers in the backup and the host's current hook listing.
A 0.12.0 checksum cannot reconstruct earlier decisions. Stop if a command inherited
another command's approval or disablement, or if a decision is missing or unclear.
Resolve that conflict through the host. Never copy an approval by index. Loom never
grants host trust. Check overlapping hook order explicitly, including wildcard groups.
Only literal, disjoint tool matchers may move across the managed Read/Skill group
without another review. Keep sensitive preview output private.

Use the preview's `hookReview.hash` for the approved installation. For manual maintenance
use a quiet window or add `--wait-idle` to wait without granting future maintenance. To authorize future native patch checks and wait for idle automatically,
include `--native-maintain` in **both** commands. This choice excludes supervision.

```sh
node managed/maintenance.cjs setup --source "$PWD" --migrate --review REVIEW_HASH --apply
node "$HOME/.local/share/knowledge-loom/maintenance.cjs" runtime-status
```

Resume an interrupted setup with the same verified source and options. Preserve any
existing recovery marker. If its intent differs, stop and reconcile the earlier operation.
Confirm 0.12.3, then verify four skills, both route modes and actual hook decisions in
each new client. Run `node --import tsx scripts/offline-runtime-smoke.ts` in a development
checkout with both CLIs installed for a separate two-start synthetic check.

For rollback, suspend maintenance, wait for readers and save the changed installation
separately. Restore the complete matched backup in one offline window. Reconcile any
new permission decisions with the owner before restoring settings. Keep the old bundle,
state, receipt, launcher, links and instructions together. Verify versions and routes
again. Restoring 0.12.0 can restore its original drift failure.

## Managed installation

Stop all affected clients and maintenance jobs. Back up the installation, skill links,
runtime settings, user instructions and hook trust state. Keep project settings intact.
Choose a trusted release checkout and run from its root in a neutral environment.
Use Node.js 20+, Git, Python 3.11+ and a local macOS or Linux filesystem with atomic exchange.

```sh
node managed/maintenance.cjs setup --source "$PWD"
node managed/maintenance.cjs setup --source "$PWD" --apply
owner="$HOME/.local/share/knowledge-loom/maintenance.cjs"
node "$owner" runtime-status
```

Review every proposed file before applying. Use the same options for preview and apply.
Add `--runtime codex` or `--runtime claude` for a single new client. The default registers
both. Add `--migrate` only after reviewing matching duplicates and Claude plugin ownership.
Disable a conflicting Codex plugin through its owner. Never replace plugin caches.
Standalone installs with different contents need owner-managed removal or migration first.
Keep a backup of all local changes.

Setup creates or adopts four matching skills in `.agents/skills`. Claude uses links
to that location and Codex can discover it directly. User instructions contain a short
stable block. Each read-only route returns the generation's current policy and canonical
skill directory. SessionStart also supplies the current policy. Both clients register
UserPromptSubmit. Claude registers PreToolUse for `Read|Skill`. A change to these
interfaces requires a new reviewed migration. Setup preserves unrelated instructions
and JSON values. Repeating setup reconciles recognized old Node paths and duplicate
registrations. Only the current Node executable and a previous path recorded in the
verified setup receipt qualify. For legacy installations use the original Node path
during migration. A customized block or hook stops the operation.

`configured` reports a local configuration check. Verify the actual client, trust prompts,
project overrides, effective hooks, skill discovery and route in fresh sessions. A trusted
hook on one client says nothing about the other. Check the approved command paths and
keep disabled choices. Changed hook decisions require another preview and setup.
If any effective binding is unknown, leave supervised activation off. Once you can
guarantee the [supervised launch contract](release-maintenance.md#authorize-a-maintenance-window),
repeat preview and apply with `--supervised` and start every client through the launcher.
Add `--auto-maintain` to both commands only if you also authorize release maintenance
after successful client exits. Omit it to revoke that option. Neither choice grants
vault access or hook trust. Use `session --read-only -- CLIENT` for a local-only session.
Routes and registered hooks recheck the working directory, including a hook event's
reported directory. A client that skips delivery or changes scope without calling
the route remains unverified. Keep supervision off if you cannot enforce that boundary.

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

Keep legacy clients and jobs stopped. Older Read hooks can trigger transport.
Use the archived 0.11.0 migration procedure with a verified matching release first.
Never point a legacy owner at new skills or install a new skill over its links.

## Upgrade from 0.11.0

Use the new release checkout for both commands under [Managed installation](#managed-installation).
The installer recognizes the published 0.11.0 runner and its exact routing blocks.
A mismatched owner, changed managed contents or an incompatible pin stops migration.
Resolve each conflict under the original owner while offline. An older updater cannot
upgrade itself. Keep all clients stopped until migration completes.

During setup, a `configuring` record gates the launcher. An exchange leaves the original
file beside the configuration under a unique `.loom-*` name. On interruption preserve
these files and repeat the same approved setup. Recovery checks the recorded original,
intended result and displaced file. If there is a third value, preserve both copies,
reconcile the edit manually and review again. Do not delete the guard to bypass a conflict.
Verify that each registered event has one effective command for the right runtime,
Node path and HOME. Repeat the fresh-session checks for both clients.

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
The route reads cached advisories without acquiring a writer lock or recovering interrupted
updates. Assess them in memory, pause affected work and leave any pending assessment unresolved.
Read-only routes reject `--advisory-assessment` even when the file matches the current evidence.
Keep setup, status recovery, refresh and sync outside this operation. An authorized access route may
fetch, install or fast-forward even when no note edits were requested.

For legacy shared installations, complete [migration](#managed-installation) before
using any route. Keep the old command stopped until the new registration is verified.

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
# Use generation and skillRoot from the same successful read-only observation.
runner="$skillRoot/use-knowledge-vault/scripts/knowledge-loom.mjs"
session="codex/$generation/$(uuidgen)"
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
UserPromptSubmit and unrelated events make no Knowledge Loom maintenance network calls.
SessionStart can launch a separate job only with native maintenance authorization.
A session started with `session --read-only` propagates `KNOWLEDGE_LOOM_READ_ONLY=1`
to its descendants. Preserve this variable through the client and hook environment.
Those hooks skip release checks and recovery even with native maintenance enabled. Runtime telemetry, model requests, and plugin-manager traffic are separate from maintenance.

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
Reload the pinned instructions if a known cached version differs. When a verified advisory exists, the route returns
`advisory-assessment-required` **before** access/integration or publication. The active authorized
runtime assesses whether this operation is affected. For ordinary access or sync, copy the returned
`assessmentRequest` to a JSON file and add `proceed` and an evidence-backed `rationale`; retry with `--advisory-assessment PATH`.
Use `proceed: true` only for an unaffected operation. A false decision returns `advisory-paused`.
The decision is bound to the canonical vault, operation, installed/loaded versions, and digest of
the exact advisory evidence. A different operation or changed evidence requires another assessment.
Local contract-authorized reads remain available while the mutating route is paused. A version gap
alone is not an advisory.

`runtime-status --home PATH` reports route configuration and installed state without a release lookup
or vault fetch. `automaticMaintenance` reports exit maintenance authorization.
Verify client loading and trust separately even if the flag is true.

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
