# ADR-002: Bundle no third-party skills; ship only the original generalized repo-layout skill

**Status:** accepted
**Date:** 2026-12-24
**Deciders:** maintainers

## Context

Third-party skill collections carry mixed licences, personal path hardcoding and large prompt
footprints. The public toolkit must be MIT-clean, lean and auditable.

## Decision

1. `skills-pack/` contains only the original generalized `repo-layout` skill authored from the
   live repo-layout blueprint without third-party references.
2. Installed third-party and personal skills are excluded from the public repository with the
   rationale recorded in `layout/universal.manifest.json`.
3. `universal init` copies only `repo-layout` into a workspace; users add their own skills.

## Consequences

- Positive: clean licence, small footprint, clear provenance.
- Negative: users wanting curated skill packs must install them separately.
- Rejected: shipping a curated bundle (licence and attribution burden).

## Verification

- Public gate scans `skills-pack/` and `blueprints/` for third-party identifiers and vendor names.
- `layout/universal.manifest.json` `excluded` lists third-party skills with reasons.
- `tests/workspace.test.mjs` asserts init creates only the repo-layout skill directory.
