# {{workspace_name}}

A portable agent workspace created on {{date}} with Universal. It keeps durable state, role
definitions, prompts and project notes in plain files so any harness can read them.

## Start here

1. Read [AGENTS.md](AGENTS.md) and [STATE.md](STATE.md).
2. Keep the live worklist in [tasks/NOW.md](tasks/NOW.md) and update [HANDOFF.md](HANDOFF.md) before
   ending a long session.
3. From the Universal toolkit checkout, preview harness wiring with
   `node bin/universal.mjs harness connect <harness-id> --workspace <workspace-path>` (pointing at
   this workspace directory); re-run with `--apply` to write missing entries. Dry run writes
   nothing. Add your own skills under `skills/`; the workspace starts with only the original
   `repo-layout` skill. No third-party skills are bundled.

## Available subagent roles

Workspace init copies the profile's role files and `agents/agents.roster.json` into `agents/`. Read
the roster there (or run `universal agents`) before delegating: each role lists its id, purpose,
write/web/shell capabilities and when to use it. Read-only roles cannot edit files; `checker` may
run real read-only gates and tests without mutating the tree.

## Layout

| Folder | Holds |
|---|---|
| `agents/`, `commands/`, `instructions/`, `plugins/`, `prompts/`, `mcp/` | Harness-facing definitions and reusable prompts |
| `skills/`, `identity/`, `policy/`, `templates/` | User-owned capabilities, rules, identity ledger and templates |
| `docs/`, `research/` | Durable docs and cited research briefs |
| `goals/`, `handoffs/`, `memory/`, `tasks/` | Goals, session continuity, promoted knowledge and the live worklist |
| `receipts/`, `reports/`, `wiki/` | Evidence, reports and long-form notes |
| `config/`, `scripts/`, `tools/`, `mcp/` | Local configuration, automation, tools and tool-server templates |
