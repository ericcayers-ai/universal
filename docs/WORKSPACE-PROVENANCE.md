# Live workspace provenance and drift

## Origin

This public repository was authored fresh in its own dedicated directory from a read-only survey
of an existing multi-harness workspace and its three internal operating handbooks (covering harness
optimization, product/UX overhaul, and full-frontend overhaul). The originating workspace was
restored to its prior state after early exploration and is **not** part of this repository's build,
test or release path.

## What was generalized (snapshot 2026-12-25)

| Source area | Taken into this repo as | Generalization |
|---|---|---|
| Live workspace directory layout | `layout/universal.manifest.json`, `docs/UNIVERSAL-LAYOUT.md`, `blueprints/workspace/` | Kept durable-state, harness, capability and tooling folders; dropped personal/private/third-party/runtime material with recorded rationale |
| Live OpenCode preferences (`AGENTS.md`) | `profiles/opencode/AGENTS.md`, `docs/OPENCODE-PROFILE.md` | Kept operating preferences, safety habits, architecture discipline, owner directives; removed personal paths, machine-specific commands, vendor pins and third-party tool references |
| Live agent definitions and OpenCode config | `profiles/opencode/agents/*.md`, `agents.roster.json`, `opencode.template.json` | Kept the 8 roles as portable subagents with explicit capability flags and frontmatter permission denies; removed model pins and personal paths |
| Live model-fallback implementation | `profiles/opencode/plugins/model-fallback*.{ts,mjs}`, `model-fallback.json`, `src/universal/fallback.mjs`, tests | Generalized to named provider routes with placeholder provider ids; extracted pure planner shared by plugin/CLI/tests |
| Repo blueprint and docs system | `blueprints/repo/`, `layout/repo-layout.manifest.json`, `skills-pack/repo-layout/` | Generalized every numbered spec and doc type with generic domain placeholders; no project/trading identifiers |
| Three source handbooks | `playbooks/` | Preserved full process knowledge; stripped all direct third-party repository, vendor and skill names |
| Frontend plan quality contract (2026-12-25) | `docs/PLAN-QUALITY-CONTRACT.md`, `scripts/plan-gate.mjs`, `tests/plan-gate.test.mjs` | Generalized detail floors, machine-readable task-spec JSON schema, live-spec SHA-256 verification and zero-dependency Node gate; stripped vendor/project names and absolute paths |
| High-star AI-agent repositories (public research) | `docs/research/` | Read-only public GitHub API snapshot with citations; no code copied |

## Excluded and never imported

Secrets (`.env`, credentials), archive/backup/export/recovery/scratch state, the upstream harness
source checkout, unrelated project corpora, generated session/index metadata, third-party skill
collections, machine-specific plugins/tools, personal docs and personal goal/memory/receipt
histories. See the `excluded` list in
[`layout/universal.manifest.json`](../layout/universal.manifest.json).

## Concurrent live drift notice

Another active session has been refining frontend scoping and the planning/implementation model
handoff (owner directives on the frontend planning gate, whole-file planner reads with a
section-by-section coverage log, the fresh-context conformance verification loop, the read-only
`checker` verification-loop boundary, and frontend identity distinctness/creative divergence:
a cross-project identity ledger, divergent-convergent protocol, identity card/divergence record
and swap test on at least 4 of 6 axes). The generalized rules for those directives are already
folded into `profiles/opencode/AGENTS.md`, the role files, `playbooks/EXECUTION-PROTOCOL.md`,
`playbooks/FRONTEND-OVERHAUL.md`, `playbooks/PRODUCT-UX-OVERHAUL.md`, `blueprints/repo/DESIGN.md`
and the workspace layout (`identity/`). The latest live addendum also adds the legacy-plan identity
bridge, the exact `Identity / anti-convergence` verdict, the legacy supplement cap (about 20 tool
calls; over-budget plans, duplicate re-briefs and redoing valid work are failed runs) and planner
cap/over-cap failure rules;
these are generalized in the profile/role/playbook/conformance copies without copying live
documents. A 2026-12-24 read-only resync audit of the originating workspace reported several unclassified
live-only entries (machine-local helpers, manifest and identity notes), confirming the local setup
continues evolving independently. Because that live work may continue changing, **do not copy live
files into this repo**. Re-check drift with the audit below and deliberate before importing
anything.

## Generalized cross-session operational lessons (2026-12-29)

A subsequent generalized synthesis from aggregated session-error logs, controlled eval-loop runs
and cross-harness workflow traces (no transcripts, personal paths, project names or vendor pins
imported) folded the following portable improvements across this repository:

- `profiles/opencode/plugins/model-fallback-core.mjs` + `docs/MODEL-ROUTING.md`: HTTP 402,
  credit/billing exhaustion, usage-window limits (5-hour/weekly/monthly/free) and concurrency
  limits classified as availability failures; optional longer `creditCooldownMs` with legacy
  `state.failures` backwards compatibility; reasoning-effort tier routing (`low`/`medium`/`high`).
- `profiles/opencode/AGENTS.md` (net smaller by ~1.2 KB: 20,868 B -> 19,644 B) and role files: parallel action batching,
  stop-on-pass, trivial/headless goal bypass, edit-mode and non-overlapping batch hygiene,
  root/path/EOF/binary/regex safety, single-purpose shell commands (no destructive chaining),
  external scratch logs, quiet-window plugin/reload discipline, lost background-task and slot-limit
  recovery, `404`/PDF/`429` web stops, `tool_choice: "auto"` gateway note, dirty-tree clean
  worktrees with explicit-path staging, and measuring catalog-trimming flags on Turn-1 tokens.
- `playbooks/` + `docs/PLAN-QUALITY-CONTRACT.md` + `docs/WEB-COMPLIANCE-CHECKLIST.md` +
  `docs/VERIFICATION.md` + `docs/EXTENSIONS.md` + blueprints/skill references: instrument-first
  debugging, friction-hardened §7 one-shot planning protocol (hung-shell hash fallback, batch
  identity registry, sanitized evidence packaging), local HTTP listen-backlog reliability,
  cross-browser/HTML validation, edge-injected header disclosure, and `www`-to-apex edge redirect
  guidance.

## Additional generalized updates (2026-12-29 to 2026-12-30)

- **Modern web accessibility, static-host hygiene and canvas ergonomics (`163d5f6`):** updated
  `docs/WEB-COMPLIANCE-CHECKLIST.md` (WCAG 2.2 AA+, native `<dialog closedby="any">` with pure-CSS
  scroll containment, post-interaction form validation, self-hosted `.woff2` / zero-CDN discipline,
  case-sensitive POSIX asset checks, root-relative `404.html` paths) and
  `docs/MOBILE-AND-MEDIA-ERGONOMICS.md` (hidden-stage init & idle `rAF` pausing, mobile DPR/shader
  scaling, vertical-stack fallback, dual-mode parity, 3D tabletop stacking/friction, horizontal
  inertia galleries).
- **13-harness expansion, model-class presets and circuit breaker (`6ecd439`):** expanded
  `src/universal/harnesses.mjs` to 13 adapters (`pi`, `dsh`, `aider`, `cline`, `goose`, `copilot`
  added); added vendor-neutral `profiles/model-presets.json`, `src/universal/presets.mjs`,
  `universal presets` CLI and `docs/MODEL-PRESETS.md`; added portable
  `profiles/opencode/plugins/circuit-breaker.ts` and `circuit-breaker-core.mjs`.
- **Audit follow-ups (2026-12-30):** hardened `isCooling`/legacy cooldown checks with
  `Number.isFinite`, normalized Windows path separators and `now = 0` cooldown checks (plus bounded
  command history) in `circuit-breaker-core.mjs`, and synced `docs/STATUS.md`,
  `docs/TECHNICAL-ARCHITECTURE.md`, `docs/OPENCODE-PROFILE.md`, `profiles/opencode/README.md`,
  `docs/CLI.md`, `docs/PUBLIC-RELEASE.md`, `README.md`, `CHANGELOG.md` and `tasks/NOW.md`.
  Note: newer session logs also showed repeated skill-loader misses on unlisted IDs, reinforcing
  the existing rule to check exact active catalog IDs before invoking a skill loader.

## Public skill corpora synthesis and writing standard (2026-12-31)

A read-only survey of locally pinned public skill corpora (skill collections from several public
repositories; see [the research brief](research/2026-12-31-skill-corpora-lessons.md)) produced
these generalized additions. No third-party wording, code, scripts or dictionary text was copied.

- **Built-in skills pack:** ten original generalized skills under `skills-pack/`, owned by
  `bundledSkills` in `layout/repo-layout.manifest.json`: `repo-builder`, `repo-layout`,
  `plan-interview`, `diagnose-bug`, `test-first`, `verify-change`, `change-review`, `agent-docs`,
  `codebase-design` and `handoff` (ADR-007). `universal init` and `universal repo init` copy all of
  them; `universal repo build` adds missing ones without overwriting.
- **Add-only repo builder:** `universal repo audit <dir>` classifies a target; `universal repo
  build <dir>` plans additive repairs; `--apply` writes missing blueprint files, directories and
  bundled skill files only (ADR-008). The `repo-builder` skill drives the workflow with audit,
  verification and receipts.
- **Simplified Technical English:** `docs/WRITING-STANDARD.md` owns the adapted ASD-STE100 rules.
  `skills-pack/agent-docs/references/ste100.md` is the self-contained reference. Generated repos
  receive `docs/WRITING-STANDARD.md`. `src/universal/style.mjs`, `scripts/doc-style.mjs`,
  `npm run style` and `universal style [paths...]` enforce the mechanical rules (ADR-009).
- **Playbook and profile:** `playbooks/EXECUTION-PROTOCOL.md` section 8 adds generalized
  engineering discipline. `profiles/opencode/AGENTS.md`, the `architect`, `code-reviewer` and
  `worker` role prompts, and the blueprint `AGENTS.md` and `docs/DOCS-PROTOCOL.md` carry matching
  rules. Existing `repo-layout` skill files were converted to the writing standard.

## Session-corpus review (Jan 01 2027)

A read-only aggregate review of the session-progress archive (1,394 captured summaries: 1,324
completed, 59 stuck, 11 stopped) looked for recurring, generalizable failure modes. No personal
paths, session ids, transcripts or project names were imported.

- **Stuck causes:** the dominant failed-session causes were provider usage and quota limits,
  credit exhaustion, a gateway that accepts only `tool_choice: "auto"`, a non-interactive
  permission refusal and transient connection errors. Several later sessions were dedicated to
  resuming rate-limited work.
- **Instrument lessons:** recorded session lessons repeated the same class of evidence error.
  Examples are empty glob or grep results mistaken for absence, counts confirmed with the same
  method, generated entries missed by grep, latency mistaken for a dead tool, and deleting a
  tracked file in favour of an untracked copy.
- **Added:** original `evidence-check` skill (`skills-pack/evidence-check/`) with concrete rules
  and a report format. The profile gained a "Suspect the instrument" rule with quota, credit, slot
  and headless permission stop conditions. `playbooks/EXECUTION-PROTOCOL.md` section 8 gained
  items 12 and 13, and `diagnose-bug` and `verify-change` point to the skill.
- **CLI and gate parity:** `universal skills [list|show]` exposes the bundled catalog, `universal
  version --json` returns `{name, version}`, and the public gate fails when a bundled skill is
  missing from `docs/SKILLS-PACK.md`.

## Re-sync audit (inspect only, never imports)

```bash
node scripts/resync-audit.mjs --live <path-to-live-workspace>
node scripts/resync-audit.mjs --live <path-to-live-workspace> --json
```

The audit reads the live workspace's top-level entries only, read-only, compares them with the
curated layout manifest and the excluded list, and prints a drift report: entries present live but
not classified as shipped or excluded, shipped top-level names absent live, and a timestamp/size
signal for the live `AGENTS.md` when one exists at the live root. It writes nothing, copies
nothing and exits non-zero only if the supplied path is missing or unreadable. Treat any drift as
a prompt to inspect the live file manually and decide whether a generalized update is warranted.

## Isolation guarantees

- The public repo has its own `.git` and directory tree; it contains no symlinks or references to
  the live workspace.
- `npm test`, `npm run gate` and `npm run verify` never read or write the live workspace.
- Public gate scans repository files except hardcoded skipped directories (`.git`, `node_modules`,
  `.handoff`, `coverage`, `dist`, `build`, `.venv`, `__pycache__`) for personal absolute paths,
  secret-like literals, masked placeholder strings, unexpected binaries and forbidden identifiers
  under playbooks/profiles/skills/blueprints.
