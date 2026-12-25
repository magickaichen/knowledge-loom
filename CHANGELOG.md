# Changelog

## v0.12.4

- Find prior solutions by symptom, check where they apply, and retire outdated guidance wherever readers start. Keep evidence and open commitments intact.
- This release changes the packaged protocol. Managed installations on 0.12.3 need an [explicit upgrade](docs/runtime-maintenance.md#upgrade-from-0123). Native background checks leave the new skills staged.

## v0.12.3

- Optionally [authorize GitHub CLI and system curl](docs/release-maintenance.md#github-cli-and-public-requests) for release metadata on each device. Manual and background checks remain anonymous by default.

## v0.12.2

- [Scope project override checks](docs/runtime-maintenance.md#project-overrides) to the registered client when host session evidence agrees. Codex can work alongside supported local Claude preferences and passive allow rules.
- Keep same-client settings, hooks, unknown configurations, shared skill overrides and ambiguous sessions blocked.

## v0.12.1

- Preserve hook positions and compare command decisions and overlapping scopes. Formatting, unrelated TOML preferences and moving past disjoint tool matchers no longer invalidate routing.
- [Recover a 0.12.0 installation](docs/runtime-maintenance.md#upgrade-from-0120) with the independent release installer. Native clients can separately opt in to startup-triggered patch maintenance. A pending job waits for readers and can resume at the next authorized startup after interruption. Read-only sessions never schedule maintenance. Existing installs retain manual maintenance until authorized.

## v0.12.0

- Install the shared launcher once with setup. Compatible releases switch all four skills and the maintenance runner together. See [migration](docs/runtime-maintenance.md#managed-installation).


## v0.11.0

### Breaking changes

- Scripts calling `access --json` or `sync --json` on a selected vault must check
  the exit status before parsing stdout. Missing or stale governance now exits 2
  with a diagnostic on stderr and no JSON result. Use `--status` only for local
  observation. [Migrate scripts](docs/runtime-maintenance.md#migrate-access-and-sync-scripts)
  before re-enabling jobs.

- Stop old clients before upgrading. The 0.10.1 updater rejects the new bundle layout
  but can still synchronize under its old rules. Run the new setup before updating
  managed skills. Keep jobs paused until both clients pass the migration checks.

- Recheck governance under lock and pause when installation or advisory state is uncertain.
  Bind evidence to Git destinations, branch and requested action.
- Honor the registry environment override in both clients and reject focus paths used as
  instruction roots before reading their content.

### Vault selection and activation

- Reject ambiguous bare selectors and mismatched registered identities. Use `resolve --id ID`
  for an ID or an absolute path for a directory.
- Start both runtime routes locally. Ordinary access and sync now require fresh governance
  evidence. [Upgrade the external command and routing blocks](docs/runtime-maintenance.md#upgrade-from-0101)
  before updating managed skills.
- Activate each entry independently. Registry-only setup ends after verifying the requested
  registry change. Setup audits through its own runner.
- Resolve focus subject and view before reading content. Keep one registry through publication.

## v0.10.1

### Fixed

- Keep audits and explicit read-only requests local through activation with
  `route --operation read-only`. Claude Read and Skill hooks now observe local state only.
  Use the ordinary cooperative route for authorized release and inbound maintenance.
- Prevent Git status from refreshing the index during an audit. Report incomplete checks
  for split indexes or failed Git inspection before running a declared checker.
- Reject file-based advisory assessments on read-only routes.
- Clarify that the contract template opts into both explicit-only policies. Initializer defaults
  and existing contracts are unchanged.

Existing shared installations need updated skills and a fresh
[setup](docs/runtime-maintenance.md#strict-read-only-work) to replace the external command and
managed instructions. Verify both before starting a read-only operation.

## v0.10.0

Codex and Claude Code now start vault activation on the first substantive request in a
vault-linked directory and keep it for the session. Existing installations receive the new skills
through release maintenance, but must re-run
[setup](https://github.com/magickaichen/knowledge-loom/blob/v0.10.0/docs/runtime-maintenance.md)
to add the UserPromptSubmit hook and the new routing text. Codex then asks the user to trust the
new hooks on its first interactive start.

### Added

- Deliver an applicability notice through runtime hooks: after the routing text at SessionStart,
  and alone on every UserPromptSubmit. It names the vault, its root, and the selection source, and
  asks for the `use-knowledge-vault` skill call when a substantive request arrives before vault
  activation. See [ADR 0001](https://github.com/magickaichen/knowledge-loom/blob/v0.10.0/docs/adr/0001-stateless-applicability-notice.md).
- Add the UserPromptSubmit hook to Codex and Claude Code in setup preview and apply. Setup rewrites
  an existing managed instruction block in place and preserves the surrounding text.

### Changed

- Run the maintenance route on every vault access, but reread the contract and instruction roots
  only when it reports vault status `integrated` or release status `updated`. The routing text and
  the protocol now agree.
- Lead the `use-knowledge-vault` description with an imperative trigger for substantive work in a
  vault-linked directory, and name the skill call as the start of vault activation.

### Safety and compatibility

- The notice is stateless and computed only from the event's `cwd`, the registry, and the selected
  contract, with no network call, vault access, or note read. With no applicable vault or any
  resolution error, it adds nothing and never blocks a prompt.
- The applicability probe remains authoritative for vault selection; a registry change takes effect
  at the next prompt. Runtimes without hooks keep the instruction-file route.
- Preserve contract schema version 1, existing CLI commands, and read-only resolver and audit
  behavior.

## v0.9.0

Knowledge Loom now provides a shared maintenance entry point for stable skill releases and vault
freshness in Codex and Claude Code. Existing installations need a one-time
[setup and ownership migration](https://github.com/magickaichen/knowledge-loom/blob/v0.9.0/docs/runtime-maintenance.md); publishing this release alone does
not activate maintenance in existing sessions.

### Added

- Check published stable skill releases on use, with a shared seven-day interval, explicit version
  pins, atomic bundle replacement, and recovery that preserves a usable installation.
- Check authorized vault remotes on access at a shared 24-hour interval. Safely fast-forward clean
  checkouts and report observed, integrated, deferred, and unavailable states separately.
- Preserve local reads, edits, and commits during remote failures. Retain pending synchronization
  and use bounded evidence-based reconciliation after rejected pushes, even inside the daily cache.
- Add previewable, idempotent Codex and Claude Code setup with shared skills, explicit duplicate
  ownership migration, external access routing, and startup context without maintenance networking.
- Run maintenance before Claude native reads within the applicable vault. Native Skill invocation
  checks releases; explicit routing retains vault selection and publication.

### Safety and compatibility

- Preserve unfinished edits, live writers, existing configuration, and installation backups.
  Maintenance contention does not block otherwise authorized local reads.
- Assess verified integrity advisories before affected vault mutations; keep installed versions
  separate from instructions already loaded in a session.
- Preserve contract schema version 1 and read-only resolver/audit behavior. Inbound synchronization
  requires explicit contract configuration; provider-specific backup adapters remain external.
- Keep arbitrary shell reads and opt-out tools outside automatic interception. Hosted standalone
  invocation, independent Codex startup-hook acceptance, hot reload, and hosted semantic
  reconciliation remain unverified; see the [runtime verification record](https://github.com/magickaichen/knowledge-loom/blob/v0.9.0/docs/runtime-verification.md).
- Report missing Git in the runtime tool PATH as a dependency error, rather than a vault-lock conflict.

## v0.8.0

`init-knowledge-vault` can now turn existing authorized work into a populated vault without first
asking the user to define a topic, source list, taxonomy, or evaluation questions.

### Added

- Added zero-input source-assisted bootstrap through active and recent source views already
  available to the agent.
- Added source-linked Project and workstream notes, relevant People, Decisions, reusable Reference
  knowledge, `INDEX.md`, and a current-focus view. Categories without sourced content are omitted.
- Added one preview for the contract, source boundaries, planned notes, focus, registration,
  project association, privacy, lifecycle, and known gaps.
- Added behavior coverage for setup with multiple unrelated registered vaults and no project
  association.

### Safety and compatibility

- Distinguished source authority from tool reachability and retained source references, capture
  times, and explicit coverage gaps.
- Stopped before creating an empty placeholder vault when no useful authorized source is available.
- Preserved contract schema version 1, existing CLI commands, explicit contract-only initialization,
  conservative adoption, registration, and project association.

## v0.7.1

Linked Git worktrees now reuse the vault association registered for their main checkout.

### Fixed

- Added a `git rev-parse --git-common-dir` fallback when no project association matches the
  current worktree path directly.
- Preserved direct worktree associations as the higher-priority match.
- Added a regression test through the public `probe` command with a real linked worktree.

### Compatibility

- Preserved registry schema version 1 and all existing project associations.
- Required no registry migration or per-worktree entries for temporary checkouts.

## v0.7.0

Durable vault notes and navigation pointers now have an agent-readable writing gate with optional
support for Matt Pocock's unmodified `writing-for-agents` skill.

### Added

- Added protocol-owned checks for one source of truth, co-located rationale and provenance, stable
  terminology, conditional navigation pointers, lifecycle state, and duplicate pruning.
- Added optional `writing-for-agents` invocation after write authorization when Distill will create
  or restructure an agent-consumed note or navigation pointer.
- Added a self-contained built-in authoring fallback when the companion skill is unavailable.
- Added hermetic Codex and Claude behavior coverage for companion availability, retrieval-only
  work, and authority boundaries.

### Compatibility and safety

- Kept `writing-for-agents` optional rather than making it an installation prerequisite.
- Kept authority, evidence, privacy, subject isolation, validation, Git, sync, backup, and lifecycle
  behavior under the Knowledge Vault Protocol.
- Preserved contract schema version 1 and all existing installation routes.

### Maintenance

- Added agent-neutral contributor guidance for issue tracking, triage labels, and domain docs.
- Updated GitHub Actions to `actions/setup-node@v7`.

## v0.6.0

All handwritten contributor code now uses strict TypeScript while every installation route
continues to ship one self-contained JavaScript runner.

### Changed

- Migrated deterministic parsing, resolution, initialization, audit, content-check, and CLI source
  modules to strict TypeScript.
- Migrated build, installation, release, validation, behavior-evaluation, and test code to strict
  TypeScript.
- Added explicit internal types for contracts, registries, findings, vaults, CLI options, and
  content-check results while keeping YAML and JSON inputs runtime-validated from `unknown`.
- Added all handwritten code to the standard TypeScript validation path on Node.js 20, 22, and 24.

### Compatibility

- Preserved the protocol, contract schema, CLI commands, output, exit statuses, and Node.js 20+
  requirement.
- Kept installed skills independent of TypeScript, `tsx`, `node_modules`, and repository checkouts
  by generating the same self-contained `.mjs` distribution boundary.

## v0.5.0

Applicable vaults now participate automatically in substantive project work and preserve durable
knowledge without requiring users to know a skill name.

### Added

- Added a successful no-op `probe` command so agents can test vault applicability before asking the
  user to choose one.
- Added route-first retrieval for current attention, governance, lifecycle, and protected-data
  evidence before general relevance ranking.
- Added automatic use guidance for Codex and Claude integrations, including post-task durable
  capture and current-focus maintenance.

### Changed

- Defaulted newly initialized and conservatively adopted vaults to
  `proactive-durable-capture` writes and `maintain-after-material-change` current-state upkeep.
- Kept `explicit-only` available as an explicit contract override; existing vault contracts retain
  their declared policies.

### Safety

- Projects without an ancestor vault contract or registered project association remain a silent
  no-op instead of triggering vault selection.
- Automatic use still honors deterministic vault and subject selection, privacy boundaries,
  preview requirements, lifecycle actions, and backup declarations.

## v0.4.0

One audit can now enforce both portable vault structure and local content rules.

### Added

- Added optional `content_checks.adapter` declarations to vault contracts and trusted executable
  mappings to the local user registry.
- Merged declared checker results into the existing `knowledge-loom audit` report with observable
  adapter source, validation date, file path, and line information.
- Documented one checker result interface for vault-specific rules without adding a second audit or
  validation command.

### Safety

- Kept executable commands and private paths outside vault contracts and reusable skill packages.
- Started checkers directly without a shell and bounded their runtime and output.
- Failed closed when a checker is missing, invalid, timed out, inconsistent, or requested by an
  invalid contract.
- Kept compatibility requirements in skill bodies so every package uses portable skill
  frontmatter.

## v0.3.0

Projects can now select their registered vault automatically.

### Added

- Added preview-first `associate` CLI support for binding a canonical project directory to a
  registered vault ID.
- Added deterministic project-aware resolution: explicit selectors still win, a vault's own
  nearest contract stays authoritative, and the nearest nested project association wins before the
  single-vault fallback.
- Added direct invocation examples for standalone and plugin installs in Codex and Claude Code.

### Safety

- Kept project associations in the local user registry instead of modifying project repositories.
- Invalid or conflicting associations fail closed and do not expand a vault's declared authority.

## v0.2.0

The deterministic tooling now runs on JavaScript instead of Python.

### Changed

- Replaced the source package, CLI, builders, installer, tests, and CI with Node.js modules.
- Bundled the YAML parser into each skill's single `knowledge-loom.mjs` runner, so installed skills
  do not run `npm install`, depend on a repository checkout, or fetch code on first use.
- Declared the Node.js 20+ runtime requirement in every command-capable skill while keeping the
  instruction-only Claude Desktop ZIP free of executable runtime requirements.

### Compatibility

- Preserved the `init`, `audit`, `resolve`, and `register` CLI commands, contract schema, exit
  statuses, safety boundaries, and agent-neutral installation routes.

## v0.1.1

Initial public release.

### Added

- Four agent-neutral skills for initializing, auditing, using, and maintaining focus in governed
  Markdown knowledge vaults.
- One runtime-neutral protocol for vault selection, subject isolation, write authorization, and
  lifecycle reporting.
- Installation through `npx skills`, Claude Code and Codex plugins, and a Claude Desktop ZIP.
- Deterministic Python commands for vault initialization, registration, resolution, and audit.
- CI validation for generated skill packages, fictional fixtures, behavior cases, and distribution
  artifacts.

### Safety

- Vaults, subjects, and focus views must be selected explicitly instead of inferred by topic.
- Durable writes require the vault's declared authorization and lifecycle steps.
- Missing information remains unknown, and one subject's facts never transfer to another.
