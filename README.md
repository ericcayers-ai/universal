# Universal

**A lean, zero-dependency AI-agent workspace and repository toolkit.** One checkout to detect your
agent harness, safely connect a portable workspace/profile, scaffold production-ready
agent-maintained repositories, and verify them with runnable gates. Everything is generalized,
vendor-neutral and MIT licensed.

```bash
node bin/universal.mjs doctor      # runtimes, detected harnesses, workspace root, subagent roles
node bin/universal.mjs agents      # eight subagent roles with capabilities and when to use each
node bin/universal.mjs layout      # the curated workspace layout and excluded material
node bin/universal.mjs init ./ws --profile opencode
node bin/universal.mjs harness connect opencode --workspace ./ws --apply
node bin/universal.mjs repo init ./my-project --name "My Project" --description "One sentence."
```

No install step is required to run from a checkout: Node 20+, ESM, zero runtime dependencies.

## Copy-paste install prompt (any agent harness)

Paste this into OpenCode, Claude Code, Codex, Cursor, Gemini CLI, Antigravity, Continue, Windsurf or
any other agentic coding harness from a local clone of this repository. The full expanded version
with the CLI-only path is in [docs/INSTALL-PROMPT.md](docs/INSTALL-PROMPT.md).

```text
You are setting up the Universal agent workspace toolkit from this local checkout for the harness you are running in. Be safe and report evidence; never overwrite existing files.

1. Read README.md, AGENTS.md and docs/SELF-GOVERNANCE.md in this checkout; do not edit files here unless I ask.
2. Run `node bin/universal.mjs doctor` and `node bin/universal.mjs agents`; note the detected harness ids, workspace root and all eight subagent roles.
3. Create or reuse my workspace: `node bin/universal.mjs init <workspace> --profile opencode` (default workspace is the root shown by doctor).
4. Preview wiring with `node bin/universal.mjs harness connect <my-harness-id> --workspace <workspace>` (dry run, writes nothing). Review planned operations and conflicts, then re-run with `--apply`. Never pass `--force` unless I confirm.
5. If my harness is unlisted or only has an instruction-file adapter, adapt it: point the harness's global instruction file at this checkout's profiles/opencode/AGENTS.md, profiles/opencode/agents/ and the workspace; ensure the harness knows all eight subagent roles (architect, checker, code-reviewer, evidence-auditor, frontend-planner, oracle, researcher, worker) by id with their capabilities; map them to my harness's subagent mechanism. Do not invent model pins; tell me which tier to map where.
6. If my harness supports fallback hooks, copy profiles/opencode/model-fallback.json (replacing placeholder provider ids with my providers), validate it with `node bin/universal.mjs fallback validate <file>`, and wire the plugin only where supported; otherwise explain the manual fallback setup.
7. Consider optional plugins and MCP/tool servers: read the workspace mcp/README.md, plugins/README.md and docs/EXTENSIONS.md, and identify only generalized categories that fit my recurring workflow (for example a codebase knowledge/memory graph, browser inspection or docs lookup). Propose each candidate with source, licence, exact pinned version, scope and least-privilege config; ask me before installing or enabling anything; never auto-install servers or store secrets. Record accepted/declined choices in the workspace and leave default templates disabled.
8. Report: harness detected, exact commands run, files created or skipped, conflicts left untouched, where instructions and roles were installed, optional extension proposals/decisions, how to spawn each role, and anything needing my decision. Do not push, publish, print secrets, or overwrite existing configuration.
```

## What you get

| Capability | What it does | Where |
|---|---|---|
| Curated workspace layout | Durable state, harness, capability and tooling folders; personal/third-party/private material excluded with recorded rationale | [layout/universal.manifest.json](layout/universal.manifest.json), [docs/UNIVERSAL-LAYOUT.md](docs/UNIVERSAL-LAYOUT.md) |
| Generalized `repo-layout` skill | Original skill (no third-party skills bundled) covering layout, docs system, verification and workflows | [skills-pack/repo-layout/](skills-pack/repo-layout/SKILL.md) |
| Full repository blueprint | Root contracts, numbered specs, ADRs, research, evidence, worklist, prompts, ops, frontend, CI and standalone gates | [blueprints/repo/](blueprints/repo/README.md), [docs/REPO-LAYOUT.md](docs/REPO-LAYOUT.md) |
| Portable OpenCode profile | Generalized global preferences including goal routing, token budget and tool/shell routing, safe config template, eight subagent roles, model fallback plugin | [profiles/opencode/](profiles/opencode/README.md), [docs/OPENCODE-PROFILE.md](docs/OPENCODE-PROFILE.md) |
| Exposed agent roster | Canonical `agents.roster.json` with id, purpose, write/web/shell capability, modes and when to use; printed by CLI, doctor, connect and adapter instructions | [docs/AGENT-ROSTER.md](docs/AGENT-ROSTER.md) |
| Model fallback | Pure planner + OpenCode plugin + CLI `validate`/`plan`: ordered provider routes, model-family matching, cooldowns, retry decisions, subagent inheritance | [docs/MODEL-ROUTING.md](docs/MODEL-ROUTING.md) |
| Seven harness adapters | OpenCode full support; read-only detection and safe dry-run-first connect; adapters for Claude Code, Codex, Cursor, Gemini/Antigravity, Continue, Windsurf | [docs/HARNESS-ADAPTERS.md](docs/HARNESS-ADAPTERS.md) |
| Generalized playbooks | Execution protocol, harness optimization (6 stages), product/UX overhaul (6), frontend overhaul (5), asset catalog, scoping/two-tier, plan-conformance loop, identity divergence protocol | [playbooks/](playbooks/README.md), [docs/PLAYBOOKS.md](docs/PLAYBOOKS.md) |
| Optional extensions guide | Generalized spaces, candidate categories and approval/safety rules for optional plugins and MCP/tool servers (nothing bundled or auto-installed) | [docs/EXTENSIONS.md](docs/EXTENSIONS.md), workspace `mcp/` and `plugins/` |
| Verification | `npm test`, public hygiene gate, full verify runner; generated repos get runnable `scripts/gate.mjs` and docs gate immediately | [docs/VERIFICATION.md](docs/VERIFICATION.md) |

## Design principles

- **Safe by default.** `harness connect` is a dry run unless `--apply` is passed. Existing files
  are conflicts, never silently replaced; `--force` (regular files only) creates a timestamped
  backup first. `repo init` refuses non-empty targets. `init` never overwrites.
- **Repository is the contract.** A generated repo carries `AGENTS.md` (canonical), `CLAUDE.md`
  (adapter), a spec index, ADRs, receipts, a live worklist and a gate. The harness is an adapter,
  not the source of truth.
- **One source of truth per fact.** Roster data, layout entries and blueprint requirements are
  canonical JSON; docs, CLI output and tests read them. Public gate fails on drift.
- **No bundled third-party skills or licence risk.** Only the original generalized `repo-layout`
  skill ships. Portable preferences and roles contain no personal paths, vendor model pins or
  third-party skill names.
- **Balanced self-governance.** The same playbooks can govern this repository when a change needs
  a staged process, but ordinary edits follow a lightweight contract instead of running a
  ceremony. See [docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md).
- **Read-only means read-only.** Verifier `checker` may run real read-only gates/tests in
  verification-loop and plan-conformance mode and quote exact commands/exit codes, never mutating
  the tree; other read-only roles stay read-only.

## Research-informed positioning

A 2026-12-24 snapshot of 10 high-star AI-agent repositories ([brief](docs/research/2026-12-24-high-star-agent-repos.md))
showed that agent tooling succeeds when it is lightweight and inspectable, skills are focused and
discoverable, preferences and roles are portable, harness behavior is explicit, and gates are
real. Universal reflects that: zero dependencies, plain files, one original skill, a canonical
roster every harness can see, dry-run-first connection, and immediate deterministic gates.

## Quick start for contributing

```bash
npm test          # unit, integration, roster, CLI and gate tests
npm run gate      # public hygiene, secrets, licences, consistency
npm run verify    # everything + scaffold and CLI smoke
```

Read [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md) and
[docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md) before changing code. Docs are indexed in
[docs/SPEC-INDEX.md](docs/SPEC-INDEX.md); status and open decisions are in
[docs/STATUS.md](docs/STATUS.md).

## Repository layout

```text
bin/                CLI entry point
src/universal/      zero-dependency runtime modules
profiles/opencode/  portable preferences, 8 roles, roster JSON, fallback plugin/config
layout/             machine-readable layout manifests (SSOT)
blueprints/         workspace and repository scaffold templates
skills-pack/        the original generalized repo-layout skill
playbooks/          generalized multi-stage playbooks and templates
scripts/            public gate, verify runner, resync audit
docs/               current contracts, ADRs, research, evidence, templates
tests/              node:test suites
tasks/NOW.md        live worklist and receipts
```

## Status and licence

Version 1.0.0. Push, publication and release remain gated on explicit owner approval
([docs/PUBLIC-RELEASE.md](docs/PUBLIC-RELEASE.md)). Code and documentation are licensed under
the [MIT License](LICENSE).
