---
name: use-knowledge-vault
description: Invoke before substantive work in a vault-linked directory, where an ancestor contract or project association may apply; this skill call starts vault activation for one governed Markdown vault. Also invoke for explicit requests to consult, remember, update, or sync vault knowledge.
---

# Use Knowledge Vault

Requires Node.js 20+ and local file/command access.

Execute the Knowledge Vault Protocol for one selected vault while keeping the primary task first.
Limit actions to the primary task and contract-authorized vault operations.

## Load the protocol

Resolve this `SKILL.md` to its canonical path, following symlinks. Set `<skill-root>` to the
directory containing that canonical file. Read `<skill-root>/references/protocol.md` completely
before vault access; it is the installed source of truth for authority, selection, retrieval, write
policy, lifecycle, and failure behavior.

## Run the loop

1. From the active project directory, inspect both
   `node "<skill-root>/scripts/knowledge-loom.mjs" probe --help` and `resolve --help`.
2. Choose the entry mode:
   - For ordinary substantive work, run `probe`. Treat implementation, planning, prioritization,
     review, research synthesis, decisions, and durable communication as substantive. When it
     returns `NO_APPLICABLE_VAULT`, continue the primary task without vault work or a selection
     question.
   - When the user explicitly requests a vault operation, run `resolve`. Append a selector only
     when the user or invoking wrapper supplied one, and apply the protocol's selection failure
     behavior.
3. Pin the canonical root and registry. Read the contract and all instruction roots locally.
   For audits and explicit read-only requests stay local with `access ROOT --status --json`.
   Otherwise follow **Prepare inbound access** including its governance gate. Reload governing
   files after integration or update. Complete **Retrieve** and disclose freshness limitations.
4. Evaluate **Write authorization** after the primary task. Enter **Distill** only when the selected
   policy and current request authorize a vault change. When that branch will create or restructure
   an agent-consumed note or navigation pointer, apply the protocol's **Agent-readable
   writing** gate. When a trusted, applicable `writing-for-agents` skill is available within
   existing authority, invoke it for structure and navigation, then complete the built-in gate.
   Otherwise use the built-in gate alone. Authority, evidence and lifecycle stay with the protocol.
5. After any write, run the deterministic audit:

   ```bash
   node "<skill-root>/scripts/knowledge-loom.mjs" audit <vault-path> --registry PATH
   ```

   This single audit includes any read-only content checker declared by the contract and configured
   in the local registry; do not invoke that checker separately. Pass the same non-default registry
   path used during resolution. The write branch is complete only after the combined audit result
   and every required Git, sync, and backup state are known. Preserve a valid partial result when a
   later lifecycle step fails. For pending synchronization or divergent history, follow the
   protocol's **Pending synchronization** reference; finish agent evidence review before escalating
   an unresolved factual question.

## Report

Lead with the primary outcome. Name vault context only when it changed that outcome. For a write,
list every affected note and its exact saved, validated, committed, synced, and backed-up state. For
a blocked write, apply the protocol's failure behavior and return one capture candidate when useful.
