---
name: repo-layout
description: "Full production repository layout and maintenance workflow for AI-agent-built software: root contracts, numbered specs, ADRs, research/evidence receipts, worklist, verification gate, CI, prompts, frontend and operations folders. Use when starting a repository, reorganizing docs or planning, onboarding coding agents, or auditing drift between specs, decisions, plans and verification."
---

# Repository layout

Use this skill to create or repair a production-ready repository that stays coherent across many
sessions, agents and harnesses. The repository is the contract, not the harness.

## When to use

- Starting a new repository or re-organizing an existing one.
- Onboarding agents that need one canonical read order and truth map.
- Adding specs, ADRs, research briefs, evidence receipts or release reviews.
- Auditing drift between documentation, plans and the verification gate.

## Core principle: one owner per fact

Every load-bearing value (limit, date, schema, interface, design token, workflow rule) has exactly
one owning file. Other files link to the owner instead of copying the value. When two documents
disagree, the more specific owner wins and the other file is a defect to fix the same day.

- External constraints and deadlines live in `docs/00-RULES.md`.
- Requirements live in `docs/01-PRD.md`; architecture and module boundaries in `docs/02-TRD.md`.
- Journeys and states live in `docs/03-APP-FLOW.md`; design tokens in the canonical machine-
  readable token file with `DESIGN.md` as the locked visual contract.
- Data contracts and invariants live in `docs/05-SCHEMA.md`.
- Plans and phase exits live in `docs/06-MASTER-PLAN.md`; live status lives in `tasks/NOW.md`.
- Domain rules live in numbered domain specs `docs/NN-DOMAIN.md`.
- Decisions live in append-only ADRs `docs/decisions/ADR-NNN-slug.md`.
- External evidence lives in `docs/research/`; commands and observed output in `docs/evidence/`.
- Agent instructions live in `AGENTS.md`; `CLAUDE.md` is a thin adapter that defers to it.
- The verification gate lives in `scripts/gate.mjs` and runs the same checks locally and in CI.

Read [references/layout.md](references/layout.md) for the full folder-by-folder contract.

## Minimum viable repository

A repository is usable when it has: `README.md`, `AGENTS.md` (plus harness adapters),
`docs/SPEC-INDEX.md`, `docs/STATUS.md`, `docs/DOCS-PROTOCOL.md`, numbered specs for rules/product/
architecture/flow/design/schema/plan/verification/operations/security, `docs/decisions/` with a
template, `docs/evidence/`, `tasks/NOW.md`, `scripts/gate.mjs`, `.github/workflows/ci.yml`,
`.env.example`, `.gitignore` and a `LICENSE` added before publishing. Add `prompts/`, `frontend/` and `ops/` only when the
project has them; remove rows and folders that are not real instead of shipping empty ceremony.

## Workflow

1. **Orient** - read `AGENTS.md`, `docs/SPEC-INDEX.md`, `docs/STATUS.md`, the owning spec and
   `tasks/NOW.md` before editing. One writer per file; parallel research is read-only.
2. **Change** - smallest change that satisfies a stated acceptance check. Update the owning spec
   and an ADR for cross-cutting or hard-to-reverse choices in the same change.
3. **Prove** - run the repository gate plus the real lint, typecheck, tests, boundary/SSOT checks
   and security scan for the changed surface. Never weaken a test or add a suppression to get green.
4. **Record** - write the command, exit code and observed result in `tasks/NOW.md` or
   `docs/evidence/`. Separate Verified from Blocked with the exact local verification command.

Read [references/workflows.md](references/workflows.md) for the multi-stage overhaul protocol,
two-tier planning rules and conformance verification loop.

## Documentation rules

- Use four certainty classes: Fixed, Safety, Provisional, Open (with owner and date).
- One H1 per Markdown file; descriptive headings; working relative links; UTF-8 and LF.
- Never renumber or reuse numbered specs; never edit an accepted ADR to reverse it - append a
  superseding ADR.
- No secrets, tokens, credentials or personal absolute paths in any tracked file.
- Markdown files use a plain "what it owns" sentence in the header and link to related owners.

Read [references/docs-system.md](references/docs-system.md) for document types, ADR format and
evidence receipt schema.

## Verification and safety

- `node scripts/docs_gate.mjs` is deterministic and offline: numbered specs indexed, local links
  resolve, no unresolved template tokens, no personal absolute paths, core documents exist.
- `node scripts/gate.mjs` runs the docs gate, checks required root files and a populated worklist,
  and prints one verdict line per check. Add the project's real lint/typecheck/test/security
  commands to it as they exist (the scaffold leaves them as commented examples). The same command
  runs in CI.
- Release requires a pre-ship review with the verification matrix and dated owner approval.
- Push, publish, spend, delete history or widen permissions only with explicit approval.

Read [references/verification.md](references/verification.md) for the test pyramid, security
baseline and release checklist.
