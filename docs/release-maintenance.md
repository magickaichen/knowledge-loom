# Stable release maintenance

## Choose an owner

Standalone skills still run directly from their own directory. Use the manager that installed
them. To manage a device, follow [Managed installation](runtime-maintenance.md#managed-installation).
One owner controls the maintenance runner, all four skills, runtime routing and registered
hook handlers. Keep independent copies and plugin caches outside its targets.

An existing 0.11.0 device needs a one-time migration. Its updater requires
`references/governed/contract-schema.md` in init and audit. Both skills now ship
`references/managed/contract-schema.md` only. Keep the root and governed copies absent
from the release archive. An older updater can ignore a new compatibility field.

The low-level `bootstrap --source PATH --target SKILLS_DIR` command adopts matching copies
of the current release without registering clients. It preserves original directories and
links under `backups/` and leaves installer bookkeeping intact. Repeat bootstrap to finish
interrupted adoption. Complete runtime setup before enabling supervised activation.

## Native patch maintenance

Choose `setup --native-maintain` during preview and apply only if you authorize
SessionStart to launch a separate release job. The installer waits for a quiet
window. Use a terminal independent of the clients. No login item or service is installed.
Omit the flag on a subsequent setup to revoke under the installation writer lock.
An activation that already owns that lock can finish first. Verify revocation with
`runtime-status` and check that `nativeMaintenance` is false.

A delivered SessionStart outside a read-only session can start one job per
registration when a check is due or work is prepared. The job may download while
readers run. It checks busy admission every 15 seconds until it can finish or the
grant changes. It does not poll for future releases. No login service is installed.
After process termination or reboot, the next authorized SessionStart reconciles
an interrupted native switch under exclusive admission, then retries prepared work.
Without delivery there is no new wakeup. An unavailable process inventory defers activation.
Read-only routes and sessions never launch a job or reconcile a switch.

Resident Orca, ChatGPT, app-server, Claude and Chrome native host processes alone
do not indicate an active reader. Shared admission protects registered operations
and wrapped sessions. Visible standalone skill runners also veto a switch.
A process snapshot cannot exclude late readers. Native activation
therefore requires the same release series, identical skill trees, matching directory
permissions, the stable launcher and compatible interface, and exclusive reader admission.
Use the canonical generation returned by the route for the entire operation, including
dependencies. Old generations remain on disk. Resolving `current` twice can mix versions.
Consumers that bypass admission and re-resolve paths are outside this contract.
Changed skills or interfaces require explicit migration.

## Authorize a maintenance window

Only enable `--supervised` if every client, job and resumed session starts through the
same device launcher before discovery and stays attached until it discards its cache.
Close older clients first. Detached daemons, direct launches, unverified project overrides
and tools retaining a cache after exit break that assumption. Omit the flag on such devices.
Reapply setup without the flag to withdraw supervision. Use a local macOS or Linux filesystem
supporting flock and atomic exchange, Python 3 with fcntl, Node.js 20+ and Git.

Supervision alone permits switching during an authorized maintenance operation. To also
authorize outbound release checks, staging and activation on normal client exit, preview
and apply the separate option from the trusted release root, keeping your other setup flags.

```sh
node managed/maintenance.cjs setup --source "$PWD" --supervised --auto-maintain
node managed/maintenance.cjs setup --source "$PWD" --supervised --auto-maintain --apply
```

Start each interactive client through the same owner. For a strictly local session, use
the third form to suppress the exit job and keep all vault operations read-only.

```sh
owner="$HOME/.local/share/knowledge-loom/maintenance.cjs"
node "$owner" session -- codex
node "$owner" session -- claude
node "$owner" session --read-only -- codex
```

After a successful client exit, the supervisor drops its reader lock and waits for a
separate maintenance process. The process rechecks the generation and setup approval
under the installation lock, then honors the pin, retry delay and seven-day interval.
A fresh prepared release can switch offline. The next successful exit retries deferred
work. Failures go to stderr and preserve the client exit code. A failed or signaled
client skips the job. No daemon or scheduler runs between sessions.

To revoke exit maintenance, stop clients and repeat preview and apply from the installed
release without `--auto-maintain`. Use the installed source and runner after an upgrade
(`cd "$HOME/.local/share/knowledge-loom/current"` first). For a separate authorized check
or recovery run `node "$owner" use` from a neutral directory. A governed vault operation
can still prepare a release under its own authorization. Hooks never launch the exit job.

The client wrapper holds a shared lock on the installation directory for its lifetime.
The writer takes a nonblocking exclusive lock before its final checks and keeps it through
readback. A reader arriving during download delays the switch. A client arriving during
activation must retry. This is cooperative admission. A command run outside the wrapper
cannot establish that other clients are idle.

- `prepared` means a candidate is on disk. Close active clients. A successful opted-in exit retries activation.
  Without either maintenance grant, the old installation remains active.
- `updated` means the pointer, adopted paths, runner, skills and registered configuration
  passed local readback. Runtime loading and trust are still unverified.
- `busy` means another writer owns maintenance. Retry after it exits.
- `failed` and `backoff` include the recovery reason and retry time. Preserve the
  device files and investigate conflicts before retrying. Offline checks retain the
  installed generation. A prepared candidate expires after seven days.

The first authorized check is due immediately. Successful observations last seven elapsed
days. Retry delays start at one minute and double to a maximum of six hours.
Use `use --pin VERSION` to request a published compatible release, including a downgrade.
Use `use --pin none` to return to the newest stable release. Every activation uses a fresh
directory, including a rollback to an earlier version. Renew governance after each switch.

## GitHub CLI and public requests

Release checks are anonymous by default, including after an upgrade. Starting with
0.12.3 you can separately authorize the system curl to receive the **full credential**
of the active github.com account from GitHub CLI through a private pipe. This applies
to manual checks, pin changes and any background checks you separately authorize.
It grants no startup, supervision, activation or vault permissions.

Preview and apply on each device from the installed release. These commands show
manual maintenance. Keep your existing runtime and maintenance flags in both
commands if you want to retain them, including `--native-maintain` where applicable.

```sh
cd "$HOME/.local/share/knowledge-loom/current"
node managed/maintenance.cjs setup --source "$PWD" --github-metadata
node managed/maintenance.cjs setup --source "$PWD" --github-metadata --apply
node "$HOME/.local/share/knowledge-loom/maintenance.cjs" runtime-status
```

Check `githubMetadata` and the maintenance mode. To revoke, repeat preview and apply
without `--github-metadata` and confirm `githubMetadata` is false. Authorization is bound
to the local installation directory. Check it again after restoring a backup. A rollback
to an older runner suspends credential use. Revoke before rollback if you want it to
stay off when you upgrade again.

Authenticated checks require the OS account home, a private default `~/.config/gh`
with user-owned, unlinked regular configuration files (mode 0600), and a trusted
`gh` in `/usr/bin`, `/opt/homebrew/bin` or `/usr/local/bin` supporting local account
lookup and `auth token --user`. On macOS or Linux they also require system
`/usr/bin/python3` and `/usr/bin/curl` with HTTPS and variable expansion (8.3+).
The anonymous path requires neither curl nor gh. The runner ignores project tools,
proxy settings, alternate CLI configuration paths and token environment variables.

If gh or its default login file is absent at the start, the check uses the public API.
A present file with no identifiable active account is ambiguous. Unknown login state,
an account change, unsupported tools, unsafe permissions and request failures stop
the check. Check your local gh login, file permissions and system tools, or revoke
the grant to use public requests. Respect the retry time in `status`. The runner
never retries an authenticated failure anonymously. Archives always use public HTTPS.

**First upgrade.** The installed runner handles the whole check. Versions 0.12.1
and 0.12.2 still need public API quota to stage 0.12.3. If pinned to 0.12.2,
run `use --pin none` in an authorized window to return to the latest stable release.
A failed check can already have cleared the pin. Respect the retry time and run
`use` again. Native maintenance can activate a prepared compatible patch at an
authorized idle startup. The launcher stays in place and loads the new runner on
the next invocation. Rolling back restores the earlier runner's network behavior.

## Release trust and recovery

The GitHub repository, its published stable tags, GitHub API and HTTPS transport form
the trust boundary. A tag resolves to a commit and tree. The owner compares the extracted
package, runner, interface, four skill trees and optional advisories against the Git blob
IDs and file modes from that tree. Skill scripts must be executable (100755), other
files regular (100644). Every skill must include matching protocol and synchronization
rules. Init and audit must agree on the managed contract schema. Loom rejects truncated trees.
All release requests reject redirects. For authenticated metadata, Loom uses
system curl to request repository ID 1313505044 on api.github.com
and checks the canonical repository URLs in the returned objects. It checks the approved
interface digest before running the candidate probe. The probe must understand the current
registrations without changing them. The build checks the distributed runner against source.
This provides no independent signature against repository or publisher compromise.

A locally trusted initial checkout supplies both the installer and its managed payload.
Keep the installation private. A hostile same-account process could replace the launcher,
state or executable. Never use an untrusted source, Node preload or tool path.

The owner records the verified candidate in `state.json`, persists switch intent,
renames one symlink on the same filesystem, and checks the selected generation.
A later authorized `use` compares the observed pointer with both recorded generations.
An unknown pointer or modified installation requires inspection. Preserve the entire
installation, including the older bundles, on failure. Do not reset the pointer by hand.
Process interruptions are tested. Power loss, network filesystems and filesystem corruption
are outside the tested recovery model.

`status`, `runtime-status`, read-only routes and explicitly read-only hooks never perform release recovery
or network checks. They may refuse incomplete state. Advisories match the installed
version and any explicitly known loaded version. Assess them under the
[runtime rules](runtime-maintenance.md#status-recovery-and-boundaries) before vault mutation.
