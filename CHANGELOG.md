# Changelog

All notable changes to this project are documented in this file. The format follows a
human-readable version of Keep a Changelog; versions use semantic versioning.

## [Unreleased]

### Added

- Original generalized built-in skills pack (11 skills): `repo-builder`, `repo-layout`,
  `plan-interview`, `diagnose-bug`, `evidence-check`, `test-first`, `verify-change`,
  `change-review`, `agent-docs` (with a Simplified Technical English reference), `codebase-design`
  and `handoff`; membership owned by `bundledSkills` in `layout/repo-layout.manifest.json`
  (ADR-007).
- `evidence-check` built-in skill plus generalized instrument and exhaustion rules in
  `profiles/opencode/AGENTS.md` and `playbooks/EXECUTION-PROTOCOL.md` section 8 (empty-search and
  hidden-path checks, counting method, independent oracles, minimal probes, quota, credit, slot
  and headless permission stop conditions), synthesized from a session-progress corpus review.
- `universal skills [list]` and `universal skills show <id>` with JSON output, `universal version
  --json` returning `{name, version}`, and a public-gate check that every bundled skill appears in
  `docs/SKILLS-PACK.md`.
- Add-only repository builder: `universal repo audit` classifies a target as `empty`, `existing`,
  `partial`, `noncompliant` or `compliant`; `universal repo build` plans or (`--apply`) writes
  missing blueprint files, directories and bundled skills without overwriting existing files
  (ADR-008). `repo init` and workspace `init` now copy every bundled skill.
- Simplified Technical English writing standard (`docs/WRITING-STANDARD.md`,
  `blueprints/repo/docs/WRITING-STANDARD.md`), pure style checks (`src/universal/style.mjs`),
  `scripts/doc-style.mjs` / `npm run style`, and `universal style [paths...]` (ADR-009).
- Public research synthesis of public skill corpora (`docs/research/`) and playbook section 8
  "Generalized engineering discipline" (interview, tracer slices, test seams, failing
  reproduction, two-axis review, evidence grading, subtract/encode, writing, handoffs, layered
  skills, reversibility).
- 16-movement visual style library (`docs/STYLE-MOVEMENTS.md`) with anti-monoculture rotation
  rules across frontend planning and identity ledgers.
- Mobile, touch and media ergonomics guide (`docs/MOBILE-AND-MEDIA-ERGONOMICS.md`) including
  interactive web canvas scaling, hidden-stage init, idle `rAF` pausing, dual-mode parity, 3D
  tabletop physics and horizontal inertia galleries.
- Public website compliance, WCAG 2.2 AA+ and launch checklist (`docs/WEB-COMPLIANCE-CHECKLIST.md`)
  covering native `<dialog>` ergonomics, post-interaction form validation, CSP/COOP/CORP/Permissions
  headers, self-hosted fonts, case-sensitive POSIX paths, edge-injected header disclosure,
  edge redirects and cross-browser/HTML validation.
- Vendor-neutral model-class presets (`profiles/model-presets.json`, `src/universal/presets.mjs`,
  `universal presets` CLI, `docs/MODEL-PRESETS.md`).
- Portable OpenCode circuit-breaker plugin (`profiles/opencode/plugins/circuit-breaker.ts`,
  `circuit-breaker-core.mjs`) guarding `BASH_THRASH`, `SCATTER_SEARCH`, `REREAD_THRASH` and
  `timeout /t` under POSIX shells.
- Six additional harness instruction-file adapters (`pi`, `dsh`, `aider`, `cline`, `goose`,
  `copilot`), bringing total supported harnesses to 13.
- Bounded `tool_output` default (`max_lines: 400`, `max_bytes: 12000`) in
  `profiles/opencode/opencode.template.json`.
- Friction-hardened §7 one-shot execution protocol in `docs/PLAN-QUALITY-CONTRACT.md`.

### Changed

- Generalized the strongest practices from the public skill-corpora survey into
  `skills-pack/`, `playbooks/EXECUTION-PROTOCOL.md` section 8, `profiles/opencode/AGENTS.md` and
  the `architect`, `code-reviewer` and `worker` role prompts; generated repositories now include
  `docs/WRITING-STANDARD.md` and reference it from `AGENTS.md` and `docs/DOCS-PROTOCOL.md`.
- Generalized cross-session operational rules across `profiles/opencode/AGENTS.md` (net smaller:
  `20,868 B -> 19,644 B`), six role prompts, four playbooks, docs, blueprints and `repo-layout`
  references; normalized Markdown files to LF.
- Expanded `model-fallback-core.mjs` / `model-fallback-runtime.mjs` to classify HTTP `402`,
  credit/billing exhaustion, verb-anchored usage-window limits and concurrency limits with shared
  regex fragments, validation false-positive guards, optional `creditCooldownMs` persistence in
  `state.cooldownUntil`, unexpired/legacy cooldown retention, `Number.isFinite` timestamp checks
  and exhausted HTTP `402` retry suppression.
- Hardened `circuit-breaker-core.mjs` with Windows/POSIX path normalization on edit resets,
  `now = 0`-safe first-hint cooldown checks and bounded command-history retention (64 entries).
- Synced `docs/STATUS.md`, `docs/TECHNICAL-ARCHITECTURE.md`, `docs/OPENCODE-PROFILE.md`,
  `profiles/opencode/README.md`, `docs/CLI.md`, `docs/PUBLIC-RELEASE.md`,
  `docs/WORKSPACE-PROVENANCE.md` and `README.md` with the 13-harness, presets and circuit-breaker
  surfaces.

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

