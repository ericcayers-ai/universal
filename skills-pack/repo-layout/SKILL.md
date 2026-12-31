---
name: repo-layout
description: "Full production repository layout and maintenance workflow for AI-agent-built software: root contracts, numbered specs, ADRs, research and evidence receipts, worklist, verification gate, CI, prompts, frontend and operations folders. Use when starting a repository, reorganizing docs or planning, onboarding coding agents, or auditing drift between specs, decisions, plans and verification."
---

# Repository layout

Use this skill to create or repair a production-ready repository that stays coherent across many sessions, agents and harnesses. The repository is the contract, not the harness.

To create or repair a repository now, use the `repo-builder` skill. It audits the target and runs an add-only build.

## When to use

- Starting a new repository or reorganizing an existing one.
- Onboarding agents that need one canonical read order and truth map.
- Adding specs, ADRs, research briefs, evidence receipts or release reviews.
- Auditing drift between documentation, plans and the verification gate.

## Core principle: one owner per fact

Every load-bearing value has one owning file. Examples are limits, dates, schemas, interfaces, design tokens and workflow rules. Other files link to the owner instead of copying the value. When two documents disagree, the more specific owner wins. Fix the other file the same day.

- External constraints and deadlines live in `docs/00-RULES.md`.
- Requirements live in `docs/01-PRD.md`. Architecture and module boundaries live in `docs/02-TRD.md`.
- Journeys and states live in `docs/03-APP-FLOW.md`.
- Design tokens live in the canonical token file, with `DESIGN.md` as the locked visual contract.
- Data contracts and invariants live in `docs/05-SCHEMA.md`.
- Plans and phase exits live in `docs/06-MASTER-PLAN.md`. Live status lives in `tasks/NOW.md`.
- Domain rules live in numbered domain specs `docs/NN-DOMAIN.md`.
- Decisions live in append-only ADRs `docs/decisions/ADR-NNN-slug.md`.
- External evidence lives in `docs/research/`. Commands and observed output live in `docs/evidence/`.
- Agent instructions live in `AGENTS.md`. `CLAUDE.md` is a thin adapter that defers to it.
- The verification gate lives in `scripts/gate.mjs` and runs the same checks locally and in CI.

Read [the layout reference](references/layout.md) for the full folder-by-folder contract.

## Minimum viable repository

A repository is usable when these core files exist.

- Root contracts: `README.md`, `AGENTS.md`, harness adapters and `.gitignore`.
- Documentation: `docs/SPEC-INDEX.md`, `docs/STATUS.md` and `docs/DOCS-PROTOCOL.md`.
- Numbered specs for rules, product, architecture, flow, design, schema, plan and verification.
- Operations and security specs as the project needs them.
- Decisions: `docs/decisions/` with an ADR template.
- Evidence: `docs/evidence/` and a populated `tasks/NOW.md`.
- Automation: `scripts/gate.mjs`, `.github/workflows/ci.yml` and `.env.example`.
- Release: a `LICENSE` added before publishing.

Add `prompts/`, `frontend/` and `ops/` only when the project has them. Remove rows and folders that are not real. Do not ship empty ceremony.

## Workflow

1. **Orient.** Read `AGENTS.md`, `docs/SPEC-INDEX.md`, `docs/STATUS.md`, the owning spec and `tasks/NOW.md`.
2. **Change.** Make the smallest change that satisfies a stated acceptance check. Update the owning spec in the same change. Add an ADR for cross-cutting or hard-to-reverse choices.
3. **Prove.** Run the repository gate and the real project checks. Include lint, typecheck, tests, boundary checks and the security scan for the changed surface. Never weaken a test or add a suppression to get green.
4. **Record.** Write the command, exit code and observed result in `tasks/NOW.md` or `docs/evidence/`. Separate Verified from Blocked and give the exact local command.

Parallel research is read-only. Keep one writer per file.

Read [the workflows reference](references/workflows.md) for the multi-stage overhaul protocol, two-tier planning rules and the conformance verification loop.

## Documentation rules

- Use four certainty classes: Fixed, Safety, Provisional and Open with owner and date.
- Use one H1 per Markdown file, descriptive headings and working relative links.
- Use UTF-8, LF line endings and a trailing newline.
- Never renumber or reuse numbered specs.
- Never edit an accepted ADR to reverse it. Append a superseding ADR.
- Keep secrets, tokens, credentials and personal absolute paths out of tracked files.
- Start each doc with a plain sentence that says what it owns and link to related owners.
- Follow Simplified Technical English for new and edited docs. Read `docs/WRITING-STANDARD.md` when it exists. Write short sentences, active voice and one term per concept.
- Keep one document to one mode: tutorial, how-to, reference or explanation.

Read [the documentation system reference](references/docs-system.md) for document types, ADR format, evidence receipt schema and writing rules.

## Verification and safety

- `node scripts/docs_gate.mjs` is deterministic and offline. It checks the spec index, local links, template tokens, personal paths and core documents.
- `node scripts/gate.mjs` runs the docs gate and checks required root files and a populated worklist. It prints one verdict line per check. Add the real project commands to it as they exist.
- Release needs a pre-ship review with the verification matrix and dated owner approval.
- Push, publish, spend, delete history or widen permissions only with explicit approval.
- A failed gate needs a root-cause fix. Never weaken the check.

Read [the verification reference](references/verification.md) for the test pyramid, security baseline and release checklist.
