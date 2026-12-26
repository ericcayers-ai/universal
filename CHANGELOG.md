# Changelog

All notable changes to this project are documented in this file. The format follows a
human-readable version of Keep a Changelog; versions use semantic versioning.

## [1.0.0] - 2026-12-26

### Added

- Zero-dependency Node CLI (`bin/universal.mjs`, `src/universal/`): `doctor`, `detect`, `layout`,
  `agents`, `init`, `harness list|detect|connect`, `repo init|verify`, `fallback validate|plan`,
  `version`, `help`.
- Harness detection and safe connect for OpenCode (full: agents, AGENTS.md, config template,
  fallback plugin/config, roster JSON) plus instruction-file adapters for Claude Code, Codex,
  Cursor, Gemini CLI / Antigravity, Continue and Windsurf. Dry-run default, conflict-safe apply,
  `--force` backup behavior.
- Curated portable workspace layout (`layout/universal.manifest.json`,
  `docs/UNIVERSAL-LAYOUT.md`) with recorded exclusions.
- Full repository blueprint (`blueprints/repo/`, `layout/repo-layout.manifest.json`) with root
  contracts, numbered specs, ADRs, evidence, research, worklist, prompts, frontend, ops, config,
  CI and standalone gates (`scripts/gate.mjs`, `scripts/docs_gate.mjs`).
- Original generalized `repo-layout` skill (`skills-pack/repo-layout/`) with layout, docs,
  verification and workflow references.
- Portable OpenCode profile: generalized preferences, safe config template, eight subagent roles
  (`architect`, `checker`, `code-reviewer`, `evidence-auditor`, `frontend-planner`, `oracle`,
  `researcher`, `worker`), canonical roster JSON and permission validation.
- Model fallback: pure planner, OpenCode plugin, starter config, CLI validate/plan and tests.
- Generalized playbooks from three source handbooks: execution protocol, harness optimization,
  product/UX overhaul, frontend overhaul, asset catalog, templates. Includes scoping/two-tier
  directives, read-only subagent boundaries, plan-conformance verification loop, whole-file
  planner reads with coverage logs, frontend identity/creative-divergence protocol and named
  per-stage Slot A-D capability roles with cardinality/conditional rules and Disallowed boundaries.
- Generalized goal routing, token-budget/tool-routing rules and optional plugin/MCP extension
  spaces (`docs/EXTENSIONS.md`, workspace `mcp/` and `plugins/`) with approval-first installation.
- Balanced self-governance for this repository: lean AGENTS.md/CLAUDE.md, self-governance guide,
  public gate (with salted SHA-256 banned-identifier hashing), verify runner, resync audit for
  live-workspace drift.
- Generalized frontend plan-quality contract (`docs/PLAN-QUALITY-CONTRACT.md`), zero-dependency
  Node gate (`scripts/plan-gate.mjs`) and unit tests (`tests/plan-gate.test.mjs`): full-redo and
  supplement floors, 17 per-task fields, `path:line` density, live-spec SHA-256 verification and
  companion `task-specs/<project>-task-specs.json` schema (`>= 8 KB/task`).
- Package repository metadata (`author`, `repository`, `homepage`, `bugs`), full `fallback plan`
  CLI help synopsis (`[--type]`, `[--message]`, `[--now]`), trailing EOF newlines across all
  role files, and GitHub Actions workflows updated to `actions/checkout@v7` and
  `actions/setup-node@v7`.
- Public metadata and docs: README with copy-paste install prompt for any harness, CONTRIBUTING,
  SECURITY, CODE_OF_CONDUCT, ROADMAP, research brief (10 high-star agent repositories), ADRs,
  evidence receipts, templates, CI workflows.

