# Balanced self-governance

Universal ships generalized multi-stage playbooks for large overhauls. It can apply that material
to its own repository when needed, but the default must stay light: a small toolkit maintained by
agents should not carry a duplicate full repo blueprint or a ceremonial six-stage process for a
one-file fix. This page records the balance.

## Default: lightweight rules (most changes)

Use the rules in [../AGENTS.md](../AGENTS.md), the shared anti-cheating clauses in
[../playbooks/EXECUTION-PROTOCOL.md](../playbooks/EXECUTION-PROTOCOL.md) section 6, and the three
commands below. This covers docs edits, template tweaks, CLI bug fixes, tests, manifest sync and
new small features.

```bash
npm test          # node --test tests/*.test.mjs
npm run gate      # public hygiene, secrets, licences, roster and manifest checks
npm run verify    # full verification: tests + gate + scaffold/CLI smoke
```

Rules that always bind: no secrets or personal paths in tracked files, no third-party skills,
generalized neutral content, tests for every bug fix, no suppressed checks, receipts in
`tasks/NOW.md`, no push or publication without explicit owner approval.

## Escalate: when a playbook applies

Invoke a staged playbook only when its trigger matches the actual change. Scope stages to the
affected surfaces; record stages with no matching surface as N/A with a reason instead of running
them.

| Trigger | Use | Scale |
|---|---|---|
| Change spans harness connectors, agent roster semantics, fallback routing, CLI architecture or context/verification design | [HARNESS-OPTIMIZATION.md](../playbooks/HARNESS-OPTIMIZATION.md) | Only affected stages; manifest under `.handoff/` (gitignored, removed after) |
| Multi-session feature or refactor touching many modules, docs and tests | [EXECUTION-PROTOCOL.md](../playbooks/EXECUTION-PROTOCOL.md) | Plan then implement; micro-batch; checkpoint per batch |
| Owner-directed frontend plan is implemented here or in a generated project | [EXECUTION-PROTOCOL.md](../playbooks/EXECUTION-PROTOCOL.md) section 5 | Fresh-context `checker` plan-conformance loop until PASS (max 5 remediation cycles) |
| A generated repository or example project needs a UI/product overhaul | [PRODUCT-UX-OVERHAUL.md](../playbooks/PRODUCT-UX-OVERHAUL.md) or [FRONTEND-OVERHAUL.md](../playbooks/FRONTEND-OVERHAUL.md) | Use the playbook there; do not copy the blueprint into this repo |

This repository itself stays lean: it has a compact root contract (`README.md`, `AGENTS.md`,
`CLAUDE.md`, `docs/`, `tasks/NOW.md`, gate scripts) rather than a copy of the full numbered
blueprint it scaffolds for projects. The full blueprint lives in `blueprints/repo/` and is
delivered to projects by `universal repo init`.

## Agent roster and verification roles at this repo's scale

- Ordinary verification: run the three commands yourself, or delegate to a fresh `checker` in
  verification-loop mode for adversarial review of a risky or large change.
- Plan-conformance mode is required only after an owner-directed plan (for example a
  `frontend-planner` plan) is implemented: a fresh checker audits the whole plan and governing
  playbook, returns strict PASS/FAIL with coverage and `file:line` defects, and the implementer
  loops with a new fresh checker until PASS (max five remediation cycles per failure class, then
  Blocked with exact commands).
- Planning-tier delegation (`frontend-planner`) is used only when the owner explicitly chooses it
  for a frontend task, and its brief stays compact with on-disk references.

## What proves a change

| Change | Minimum proof |
|---|---|
| Docs or playbooks only | `npm run gate` (links, placeholders, secrets, personal paths, roster/directive checks, citations, manifest sync) |
| CLI / src / connector / fallback | `npm test` + `npm run verify` + CLI smoke in a temp directory |
| Roster or agent role file | `npm test` (roster parity) + `npm run verify` + connect dry-run showing the roster |
| Template / blueprint | `npm test` + repo scaffold in temp dir + generated `scripts/gate.mjs` passes |
| Public-release surface | `npm run gate` + static security/secret scan (e.g., `npm audit`, `gitleaks`, or equivalent) + maintainer review |

## Live workspace independence

The live user workspace used to seed this toolkit is separate state owned by another session. Do
not read from or write to it as part of normal changes here. To inspect drift without importing
anything, use the resync audit documented in
[WORKSPACE-PROVENANCE.md](WORKSPACE-PROVENANCE.md).
