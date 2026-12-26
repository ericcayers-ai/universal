# ADR-001: Author the public toolkit in its own directory, isolated from the live workspace

**Status:** accepted
**Date:** 2026-12-24
**Deciders:** maintainers

## Context

The owner's live workspace is actively used by other sessions and contains personal paths,
private state and third-party skills that cannot be redistributed. Building a public repository
inside it would leak private material and couple the release to concurrent edits.

## Decision

1. The public repository lives in its own directory with its own git history (`main`).
2. The live workspace is treated as read-only source material for a one-time generalization; it
   is restored after early exploration and is never read or written by commands or tests.
3. Generalized material is authored fresh; provenance and drift are documented in
   `docs/WORKSPACE-PROVENANCE.md`, with `scripts/resync-audit.mjs` to inspect drift without
   importing anything.

## Consequences

- Positive: clean history, no private leakage, independent release timing.
- Negative: future live workspace improvements are not automatic; they need deliberate
  generalized re-application.
- Rejected: initializing git inside the live workspace and filtering history (coupled, risky).

## Verification

- Public gate rejects personal absolute paths and placeholders.
- `npm run verify` never touches the live workspace.
- `node scripts/resync-audit.mjs --live <dir>` reports drift read-only.
