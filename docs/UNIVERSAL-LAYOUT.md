# Universal workspace layout

The curated portable layout created by `universal init` and described by
[`layout/universal.manifest.json`](../layout/universal.manifest.json). It keeps useful capabilities
for working with agents and omits runtime, personal and third-party material.

## Groups and entries

**Identity and state** - `README.md`, `AGENTS.md`, `STATE.md`, `HANDOFF.md`, `tasks/NOW.md`,
`docs/`.

**Durable working state** - `goals/`, `handoffs/`, `memory/`, `research/`, `receipts/`,
`reports/`, `wiki/`.

**Harness integration** - `agents/` (role definitions copied from the profile with
`agents.roster.json`), `commands/`, `instructions/`, `plugins/`, `prompts/`, `mcp/` (templates
only, never secrets).

**Capabilities and rules** - `skills/` (initially only the original `repo-layout` skill),
`identity/` (cross-project frontend identity ledger for locked identity cards and swap tests),
`policy/`, `templates/`.

**Tooling and knowledge** - `config/`, `scripts/`, `tools/`.

## Starter files

`init` writes `README.md`, `AGENTS.md`, `STATE.md`, `HANDOFF.md` and `tasks/NOW.md` from
`blueprints/workspace/`, copies the eight role files and `agents.roster.json` into `agents/`,
copies `skills-pack/repo-layout/` into `skills/repo-layout/`, writes optional-extension guides and
disabled, secret-free slot templates into `mcp/` (`README.md`, `servers.example.json`) and
`plugins/` (`README.md`), seeds a blank private identity-ledger template at
`identity/FRONTEND-IDENTITIES.md` (schema and table only; project identities stay local), and
records `workspace.json` (profile, layout version, creation timestamp). Existing files are never
overwritten.

## Optional plugins and tool servers

No plugins or MCP/tool servers beyond the generalized model-fallback plugin are bundled or enabled.
The workspace `mcp/` and `plugins/` directories document candidate categories (for example a
codebase knowledge/memory graph, browser inspection, docs lookup, issue tracker, read-only database
inspection, observability) and the evaluation/safety checklist; the installer considers them with
the owner instead of auto-installing. See [EXTENSIONS.md](EXTENSIONS.md) for the generalized guide.

## Excluded from the public repository

| Path in the live workspace | Reason |
|---|---|
| `.env`, credential files | Secrets; never part of the public repo |
| `archive/`, `backups/`, `exports/`, `recovery/`, `scratch/` | Historical backups, session exports and scratch state; private and redundant |
| `harness-overhaul/` | Large upstream harness source checkout; unrelated and redundant |
| Standalone project / corpus directories | Separate projects/corpora maintained as their own repositories |
| `rag/`, `session-progress/`, `opencode-meta/` | Generated indexes and runtime session metadata; local state |
| Third-party skills under `skills/`, `skills-opencode/`, `skills-horsemen/`, `external/`, `vendor/`, `farms/`, `skill-roots/` | Licence, personal paths and prompt budget; only authored general content ships |
| Live workspace `plugins/`, `tools/`, `commands/`, `prompts/` | Mostly machine-specific or third-party; the public repo keeps the generalized fallback plugin, CLI, playbooks and profiles instead |
| Existing live `docs/`, agent definitions, goal/memory/receipt/report histories | Personal project data; public docs and roles are newly authored generalized versions |

Rationale is also embedded in the manifest's `excluded` array, which `universal layout --json`
and `universal layout` expose.
