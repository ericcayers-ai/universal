# ADR-005: Balanced self-governance: lightweight default, playbooks only when triggered

**Status:** accepted
**Date:** 2026-12-24
**Deciders:** maintainers

## Context

The owner asked that the harness-optimization playbook and generalized governance also be able to
govern the universal repository itself when needed, without over-governing it. A small toolkit
must not carry a duplicate full repo blueprint or a mandatory six-stage ceremony for every fix.

## Decision

1. Root `AGENTS.md` and `CLAUDE.md` give a compact contract (rules, read order, verification
   commands, prohibitions).
2. `docs/SELF-GOVERNANCE.md` defines the default lightweight path (edit -> test/gate/verify ->
   receipt) and a trigger table for when to invoke a staged playbook, scoped to affected stages
   with N/A reasons for skipped ones.
3. This repository intentionally does not duplicate the full numbered blueprint in
   `blueprints/repo/`; its own docs are a compact subset (current contracts, ADRs, research,
   evidence, templates, worklist).
4. The playbook's harness-optimization intro cross-references this balanced-scale rule.

## Consequences

- Positive: heavy process available for large changes, near-zero overhead for small ones.
- Negative: judgment is needed to decide when a playbook applies; the trigger table guides it.

## Verification

- `docs/SELF-GOVERNANCE.md` exists and is linked from README and AGENTS.md.
- `playbooks/HARNESS-OPTIMIZATION.md` contains the balanced-scale section.
- Public gate checks these files exist.
