# Repository layout reference

## Root contract files

| Path | Owner of | Notes |
|---|---|---|
| `README.md` | Entry point, quick start, layout map, verify commands | Keep current; link owners instead of copying values |
| `AGENTS.md` | Canonical agent instructions, invariants, read order, do-not rules | One file for every harness |
| `CLAUDE.md` | Harness adapter only | Points to `AGENTS.md`; adds no rules |
| `DESIGN.md` | Locked visual contract, token roles, negative constraints | Required when UI exists |
| `PRODUCT.md` | Audience, one-sentence purpose, red routes (max 3), anti-goals | One page |
| `ASSETS_MANIFEST.md` | Approved assets, libraries, media and external tool servers | Anything not listed needs an owner decision |
| `ROADMAP.md` | One-page outcome timeline and binary phase gates | Detail lives in the master plan |
| `LICENSE` | Licence terms | Add before publishing |
| `.env.example` | Non-secret environment variable names | Never commit real values |
| `.gitignore` | Local secrets, dependencies, build output and scratch state | `.env*` allowed only for `.env.example` |
| `.editorconfig`, `.gitattributes` | Whitespace and line-ending consistency | LF by default |
| `.gitleaksignore` | Empty or narrowly reviewed scanner allow-list | Never use it to hide real secrets |
| `docs/STATUS.md` | Fixed, safety, provisional and open decisions | Canonical status log |
| `tasks/NOW.md` | Live work state, next actions and receipts | Single live worklist |

## Folders

| Folder | Holds | Rules |
|---|---|---|
| `docs/` | Numbered specs and document-type folders | Every top-level `NN-*.md` appears in `docs/SPEC-INDEX.md` |
| `docs/decisions/` | ADRs and `ADR-000-template.md` | Append-only; supersede instead of editing accepted ADRs |
| `docs/research/` | Dated briefs with primary-source citations | Evidence, not policy; promote accepted claims to a spec or ADR |
| `docs/evidence/` | Gate, drill and release receipts | Flat file or folder with `RECEIPT.md` plus artifacts |
| `docs/plans/` | Dated phase execution plans | Live status belongs in `tasks/NOW.md` |
| `docs/reviews/` | Dated code, architecture, security and quality reviews | Include scope, commit, commands and verdict |
| `docs/specs/` | Feature specs larger than a numbered spec | Name owning numbered spec; mark superseded once merged |
| `docs/templates/` | Reusable deliverable skeletons | Pre-ship, post-ship and monthly reviews |
| `docs/architecture/`, `docs/compliance/`, `docs/ideation/` | Supporting notes | Only when real content exists |
| `src/` | Application source by layer | Models pure; controllers orchestrate; adapters wrap I/O; one composition root |
| `tests/` | `unit/`, `integration/`, `contract/`, `fixtures/` | Failing test first for every bug fix |
| `scripts/` | Runnable gates and maintenance scripts | `scripts/gate.mjs` is the single gate entry |
| `config/` | Machine-readable example configuration and SSOT inputs | No secrets |
| `prompts/` | Versioned prompt assets and `CHANGELOG.md` | No vendor/model pins inside prompt text |
| `promptfoo/` (or eval folder) | Prompt/model evaluation cases | Add a failing case for every prompt change |
| `frontend/` | Optional UI package | Only with `DESIGN.md` and `ASSETS_MANIFEST.md` |
| `ops/` | Deployment units, runners, timers | Operational steps owned by `docs/14-OPERATIONS.md` |
| `.github/` | CI workflows, issue/PR templates, dependency updates | CI runs the same gate command as local |
| `.handoff/` | Local scratch for large staged work | Gitignored; remove or retain deliberately |

## Architecture contract (`docs/02-TRD.md`)

- **Models:** pure domain logic, schemas, state transitions. No UI, I/O, HTTP, database or
  subprocess imports.
- **Controllers:** orchestration, validation, routing, persistence, lifecycle. No UI markup and no
  embedded domain math.
- **Views:** render state and dispatch typed intents. No direct fetch, storage I/O or domain math.
- **Infrastructure adapters:** files, processes, network, storage, hardware behind narrow mockable
  interfaces.
- **Composition root:** the single bootstrap wiring concrete adapters to controllers and views.
- Enforce one-way imports with a static boundary test in the gate and zero exemption globs.

## Numbered documents

| Number | Document | Owns |
|---|---|---|
| 00 | `00-RULES.md` | External constraints, deadlines, platform limits |
| 01 | `01-PRD.md` | Users, goals, anti-goals, numbered requirements |
| 02 | `02-TRD.md` | Stack, modules, boundaries, interfaces |
| 03 | `03-APP-FLOW.md` | Surfaces, journeys, state transitions, recovery flows |
| 04 | `04-DESIGN-BRIEF.md` | Design direction, token inventory, screens, accessibility target |
| 05 | `05-SCHEMA.md` | Entities, invariants, retention, migrations |
| 06 | `06-MASTER-PLAN.md` | Phases, dependencies, binary exit gates |
| 07+ | `07-DOMAIN-SPEC.md` and copies | One domain per spec |
| 13 | `13-VERIFICATION.md` | Test pyramid, drills, verification matrix, gate definition |
| 14 | `14-OPERATIONS.md` | Runbook, health checks, incidents, recovery |
| 15 | `15-TEAM-GOVERNANCE.md` | Roles, cadence, decision rights, change control |
| 16 | `16-glossary.md` | One definition per term |
| 17 | `17-SECURITY-THREAT-MODEL.md` | Assets, trust boundaries, threats, controls, residual risk |

Numbers are permanent. Retired numbers and specs are never reused. Start new domains at the next
free number and index every top-level `docs/NN-*.md` file in `docs/SPEC-INDEX.md`.

## Generated repositories

Scaffold with a CLI (`universal repo init <dir>`) or copy this layout manually. After scaffolding,
replace every placeholder before writing application code, add the real lint/typecheck/test
commands to `scripts/gate.mjs` and CI, and keep `tasks/NOW.md` current from the first change.
