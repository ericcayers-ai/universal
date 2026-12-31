# ADR-009: Use Simplified Technical English for docs and add a style gate

**Status:** accepted
**Date:** 2026-12-31
**Deciders:** maintainers

## Context

Docs, skills and agent instructions are read under time pressure and with limited context. The
owner asked for ASD-STE100 (Simplified Technical English) to guide doc writing where it fits.

## Decision

1. `docs/WRITING-STANDARD.md` owns the writing rules. It adapts the ASD-STE100 writing-rule
   discipline for software docs: one instruction per sentence, 20-word instruction limit, 25-word
   descriptive limit, active voice, imperative procedures, one term per concept, conditions before
   steps, and no semicolons or em dashes as joiners.
2. Only the public rule discipline is adapted in original words. The ASD dictionary is not copied.
   The project is not affiliated with ASD.
3. `docs/DOCS-PROTOCOL.md`, `AGENTS.md`, `profiles/opencode/AGENTS.md`, the generated repo
   blueprint docs and the `agent-docs` skill reference the standard.
4. `src/universal/style.mjs` implements deterministic checks for the mechanical rules.
   `scripts/doc-style.mjs` runs the gate on an enforced scope. `universal style [paths...]` checks
   any path. `npm run style` and `npm run verify` run the gate.
5. Enforced scope starts with bundled skills, the writing standard and the skills catalog.
   Existing docs are legacy until edited; run the gate on any changed path.
6. Judgment rules (active voice, terminology consistency, pronoun clarity) stay in review.

## Consequences

- Positive: generated repos and bundled skills carry a practical writing standard and a checker.
- Positive: sentences stay short and unambiguous; terminology drift is easier to spot.
- Negative: authors must split long sentences and avoid semicolons in prose.
- Negative: the checker is a floor, not a full STE100 compliance oracle.
- Rejected: strict dictionary enforcement. It does not fit general software docs and adds high
  friction with no clear payoff.

## Verification

- `tests/style.test.mjs` proves planted defects fail and the enforced scope passes.
- `scripts/public-gate.mjs` runs the style check on the enforced scope and tests protocol wiring.
- `npm test`, `npm run gate`, `npm run style` and `npm run verify` pass.
