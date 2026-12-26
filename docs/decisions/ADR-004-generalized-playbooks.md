# ADR-004: Preserve all source handbook knowledge as vendor-neutral playbooks

**Status:** accepted
**Date:** 2026-12-24
**Deciders:** maintainers

## Context

Three attached source handbooks (harness handoff, product/UX handoff, frontend overhaul handoff)
contain large process knowledge but also direct third-party skill/repository/vendor names and
paths that cannot be redistributed or referenced in generalized docs.

## Decision

1. All substantive rules are preserved in `playbooks/`: `EXECUTION-PROTOCOL.md`,
   `HARNESS-OPTIMIZATION.md`, `PRODUCT-UX-OVERHAUL.md`, `FRONTEND-OVERHAUL.md`,
   `ASSET-CATALOG.md`, templates.
2. Direct third-party repository/vendor/skill names and licence-encumbered content are removed;
   capability slots reduce to locally installed capabilities with embedded rules as fallback.
3. Owner directives are included as binding rules: scoping and two-tier execution; read-only
   subagent boundaries with checker verification-loop/plan-conformance permission and shell-denied
   frontend-planner; whole-file planner reads with section-by-section coverage log; fresh-context
   plan-conformance verification loop (max five remediation cycles per failure class); frontend
   identity distinctness and creative divergence protocol with cross-project ledger and swap test.
4. Playbooks can govern this repository at balanced scale (see ADR-005).

## Consequences

- Positive: complete reusable knowledge without licence or vendor exposure.
- Negative: specific installed-capability names are intentionally absent; users map their own.

## Verification

- Public gate scans playbooks/blueprints/skills for third-party and project identifiers.
- Tests check key directive phrases exist in the playbooks, profile and role files.
