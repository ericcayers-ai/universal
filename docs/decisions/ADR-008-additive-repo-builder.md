# ADR-008: Add-only repo audit and build for new and existing repositories

**Status:** accepted
**Date:** 2026-12-31
**Deciders:** maintainers

## Context

`universal repo init` only writes into an empty directory. Owners also need to bring an existing
repository, or a partially scaffolded one, up to the Universal layout. Rewriting or deleting
existing work would be unsafe and would break the dry-run-first safety model.

## Decision

1. `universal repo audit <dir>` classifies a target as `empty`, `existing`, `partial`,
   `noncompliant` or `compliant`. It reports missing files, directories and skill files plus
   verification checks. It writes nothing.
2. `universal repo build <dir>` plans an additive build. `mode` is `create` for an empty target,
   `repair` when files, directories or skill files are missing, and `noop` when nothing is missing.
3. `build` is dry-run by default. `--apply` writes missing blueprint files, directories and bundled
   skill files only. It never overwrites, deletes or renames existing entries.
4. Project name, description and owner come from flags first, then `package.json`, then the README
   title, then the directory name. Tokens render through the same `scaffoldTokens` path as `init`.
5. After `--apply`, the command runs `verifyRepo`. It exits non-zero when verification still fails
   because of pre-existing content.
6. `universal repo init` keeps its empty-target refusal and copies the same bundled skills.

## Consequences

- Positive: existing repos can adopt the full layout without losing files.
- Positive: the operation is idempotent and safe to rerun.
- Negative: a build cannot repair conflicting or broken content inside existing files. The report
  names remaining verification failures for the owner to fix.
- Rejected: overwriting existing files with `--force`. That breaks the repository's safety promise.

## Verification

- `tests/repo.test.mjs` covers empty, existing, partial and compliant targets and idempotence.
- `tests/cli.test.mjs` and `scripts/verify.mjs` cover `repo audit` and `repo build` dry-run and apply.
- `skills-pack/repo-builder/` documents the workflow.
