<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/banner-light.svg" />
  <img alt="universal: Portable AI-agent workspace and repository toolkit" src="assets/banner-light.svg" width="100%" />
</picture>

[![CI](https://github.com/ericcayers-ai/universal/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ericcayers-ai/universal/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-141413.svg)](LICENSE)

Universal is a zero-dependency Node.js toolkit for AI coding agents. From one checkout it detects which harnesses you have installed, connects a portable workspace and eight-role subagent profile without overwriting existing files, scaffolds or repairs repositories with specs, runnable gates and original built-in skills (including an add-only repo builder), applies Simplified Technical English to docs, and checks everything offline.

Requires Node.js 20 or newer. No `npm install`, no daemon, no third-party skills bundled.

## Quick start

```bash
git clone https://github.com/ericcayers-ai/universal.git
cd universal

node bin/universal.mjs doctor
node bin/universal.mjs agents
node bin/universal.mjs presets
node bin/universal.mjs skills
node bin/universal.mjs layout
node bin/universal.mjs init ./ws --profile opencode
node bin/universal.mjs harness connect opencode --workspace ./ws          # dry run (default)
node bin/universal.mjs harness connect opencode --workspace ./ws --apply  # write missing files
node bin/universal.mjs repo init ./my-project --name "My Project" --description "One sentence."
node bin/universal.mjs repo audit ./existing-repo                     # inspect without writing
node bin/universal.mjs repo build ./existing-repo                     # dry-run repair plan
node bin/universal.mjs repo build ./existing-repo --apply             # add missing layout only
node bin/universal.mjs style docs                                     # Simplified Technical English check
```

`repo build` handles both an empty folder (`mode: create`) and an existing repo (`mode: repair`).
It never overwrites, deletes or renames existing files. Use the built-in `repo-builder` skill
(`skills-pack/repo-builder/SKILL.md`) to run the same workflow with audit, verification and receipts.

`harness connect` plans operations without touching disk until you pass `--apply`. Existing files become reported conflicts. Passing `--force` replaces regular files only after saving a timestamped `.bak-*` copy.

## Copy-paste install prompt

Paste this into OpenCode, Claude Code, Codex, Cursor, Gemini CLI, Antigravity, Continue, Windsurf or another coding harness from a local clone. The expanded prompt with the CLI-only path is in [docs/INSTALL-PROMPT.md](docs/INSTALL-PROMPT.md).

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

## How it fits together

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/architecture-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/architecture-light.svg" />
  <img alt="Universal data flow from SSOT manifests through the CLI to safe targets and verification gates" src="assets/architecture-light.svg" width="100%" />
</picture>

One JSON file owns each structural fact: [profiles/opencode/agents.roster.json](profiles/opencode/agents.roster.json) owns the subagent roster, [layout/universal.manifest.json](layout/universal.manifest.json) owns the workspace layout and exclusions, and [layout/repo-layout.manifest.json](layout/repo-layout.manifest.json) owns the scaffolded repository file list and the `bundledSkills` list. CLI output, documentation tables and tests read those files directly, and `scripts/public-gate.mjs` fails when docs drift from disk.

The repository itself is the contract. Scaffolded projects ship `AGENTS.md`, `CLAUDE.md`, numbered specs, ADRs, a live worklist, and standalone `scripts/gate.mjs` and `scripts/docs_gate.mjs` checks that run offline immediately after `repo init`.

## What ships

| Area | Contents | Entry point |
|---|---|---|
| Workspace layout | Curated durable-state, harness, capability and tooling folders, plus recorded exclusions | [docs/UNIVERSAL-LAYOUT.md](docs/UNIVERSAL-LAYOUT.md) |
| Repository blueprint | Modular template with specs `00` to `17`, ADRs, `DESIGN.md`, `PRODUCT.md`, ops, CI and gates; `repo init`, `repo audit`, `repo build`, `repo verify` | [docs/REPO-LAYOUT.md](docs/REPO-LAYOUT.md) |
| Built-in skills pack | Eleven original generalized skills: `repo-builder` (create or repair any repo), `repo-layout`, `plan-interview`, `diagnose-bug`, `evidence-check`, `test-first`, `verify-change`, `change-review`, `agent-docs`, `codebase-design`, `handoff`; inspect with `universal skills` | [docs/SKILLS-PACK.md](docs/SKILLS-PACK.md) |
| Writing standard | Simplified Technical English (ASD-STE100 adapted) rules, blueprint copy, `universal style` and `npm run style` gates | [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md) |
| Portable OpenCode profile | Operating rules, goal routing, token discipline, safe config template and eight roles | [docs/OPENCODE-PROFILE.md](docs/OPENCODE-PROFILE.md) |
| Model fallback | Pure planner, OpenCode plugin and offline `validate`/`plan` CLI subcommands | [docs/MODEL-ROUTING.md](docs/MODEL-ROUTING.md) |
| Model-class presets | Vendor-neutral capability-class presets (`fast-moe-reasoning`, `frontier-planner`, `fast-scout`, `local-constrained`) and `presets` CLI | [docs/MODEL-PRESETS.md](docs/MODEL-PRESETS.md) |
| Circuit breaker | Portable OpenCode loop-guard plugin (`BASH_THRASH`, `SCATTER_SEARCH`, `REREAD_THRASH`) with tail-only hints | [profiles/opencode/plugins/circuit-breaker.ts](profiles/opencode/plugins/circuit-breaker.ts) |
| Playbooks | Execution protocol, harness optimization, product/UX overhaul, frontend overhaul and asset catalog | [docs/PLAYBOOKS.md](docs/PLAYBOOKS.md) |
| Plan-quality gate | Detail floors, `task-specs/*.json` schema (`>= 8 KB/task`) and live SHA-256 verification | [docs/PLAN-QUALITY-CONTRACT.md](docs/PLAN-QUALITY-CONTRACT.md) |
| Optional extensions | Disabled, secret-free `mcp/` and `plugins/` slots with an approval checklist | [docs/EXTENSIONS.md](docs/EXTENSIONS.md) |

## Subagent roles

Defined in [profiles/opencode/agents.roster.json](profiles/opencode/agents.roster.json) and [profiles/opencode/agents/](profiles/opencode/agents/). Read-only roles deny edits and secret file reads via native read permissions while keeping `*.env.example` readable.

| Role | Capabilities | When to use |
|---|---|---|
| `architect` | read-only / no-web / shell | Large feature, refactor or new module needing a decision-ready design |
| `checker` | read-only / no-web / shell | Cold verifier and plan-conformance auditor; runs real read-only gates and returns PASS/FAIL |
| `code-reviewer` | read-only / no-web / shell | Correctness, security, maintainability and scope review of a diff |
| `evidence-auditor` | read-only / web / no-shell | Check load-bearing claims against primary sources before trusting a brief |
| `frontend-planner` | read-only / no-web / no-shell | Zero-discretion frontend plans with identity divergence, coverage log and conformance checks |
| `oracle` | read-only / no-web / no-shell | One recommendation with trade-offs for a high-cost or ambiguous choice |
| `researcher` | read-only / web / no-shell | Primary-source research, licences, versions and feasibility |
| `worker` | write / no-web / shell | Bounded implementation inside assigned files, running the named gate |

## Supported harnesses

Universal detects and connects **13 harnesses**. OpenCode gets full profile wiring (`AGENTS.md`, `agents/`, `agents.roster.json`, safe `opencode.json` template, model-fallback plugin/config, and portable circuit-breaker plugin). Claude Code, Codex, Cursor, Gemini CLI / Antigravity, Continue, Windsurf, Pi Agent, DeepSeek Harness (`dsh`), Aider, Cline, Goose, and GitHub Copilot CLI receive dry-run-first instruction-file adapters that expose the full eight-role roster table. Detection signals and exact target paths are in [docs/HARNESS-ADAPTERS.md](docs/HARNESS-ADAPTERS.md).

## Verification

```bash
npm test                                                              # unit, integration and gate tests
npm run gate                                                          # hygiene, secrets, hashed banned IDs, links
npm run style                                                         # Simplified Technical English style gate
npm run plan-gate -- <plan.md> --spec playbooks/FRONTEND-OVERHAUL.md  # frontend plan detail floor check
npm run verify                                                        # tests, public gate, style, CLI and scaffold smoke
```

GitHub Actions runs `npm test`, `npm run gate` and `npm run verify` on Node 20 and 22.

Universal applies a balanced governance model: ordinary edits follow the lightweight rules in [AGENTS.md](AGENTS.md), while large multi-stage changes engage the playbooks described in [docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md). Design choices came from a 2026-12-24 snapshot of 10 high-star AI-agent repositories recorded in [docs/research/2026-12-24-high-star-agent-repos.md](docs/research/2026-12-24-high-star-agent-repos.md).

## Layout

```text
assets/             theme-aware SVG logo, banners and architecture diagrams
bin/                CLI entry point
src/universal/      zero-dependency ESM runtime modules
profiles/           model-class presets plus portable OpenCode profile (8 roles, fallback + circuit-breaker plugins)
layout/             machine-readable layout manifests
blueprints/         workspace and repository scaffold templates
skills-pack/        original generalized built-in skills (repo-builder, repo-layout, ...)
playbooks/          generalized multi-stage playbooks and templates
scripts/            public gate, plan-quality gate, verify runner, resync audit
docs/               contracts, ADRs, research, evidence receipts, templates
tests/              node:test suites
tasks/NOW.md        live worklist and receipts
```

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request. All docs are indexed in [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md). Open decisions live in [docs/STATUS.md](docs/STATUS.md), release notes in [CHANGELOG.md](CHANGELOG.md), and the release checklist in [docs/PUBLIC-RELEASE.md](docs/PUBLIC-RELEASE.md).

<p><br /><img src="assets/logo.svg" alt="Universal" width="24" height="24" align="absmiddle" /> &nbsp;MIT License. Copyright (c) 2026 Universal contributors.</p>
