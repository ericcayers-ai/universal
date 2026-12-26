# ADR-006: Dry-run-first, conflict-safe connectors and non-empty-target refusal

**Status:** accepted
**Date:** 2026-12-24
**Deciders:** maintainers

## Context

An agent toolkit that wires itself into a user's harness config can easily destroy existing
configuration or scaffold over projects.

## Decision

1. `universal harness connect` is a dry run unless `--apply` is passed; it prints planned
   operations and conflicts.
2. Existing targets are conflicts. `--apply` never overwrites them; `--force` applies only to
   regular-file copy/write conflicts after renaming the existing file to a timestamped
   `.bak-<stamp>` backup. Directory link targets are never replaced.
3. Directory links use a symlink/junction when possible and fall back to a recursive copy if link
   creation fails.
4. `universal repo init` refuses an existing non-empty directory; `universal init` never
   overwrites existing files.
5. Every connect result includes the subagent roster (count + ids) and adapter instructions
   include the full roster.

## Consequences

- Positive: safe re-runs, no silent data loss, predictable conflict reporting.
- Negative: users must pass `--apply` and handle conflicts deliberately.

## Verification

- `tests/harnesses.test.mjs` covers dry-run writes nothing, apply creates, conflict skipped,
  identical skip, `--force` backup, and link-dir build.
- `tests/repo.test.mjs` covers non-empty-target refusal.
