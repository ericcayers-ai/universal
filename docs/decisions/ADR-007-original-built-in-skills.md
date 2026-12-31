# ADR-007: Ship multiple original generalized built-in skills

**Status:** accepted
**Date:** 2026-12-31
**Deciders:** maintainers

## Context

ADR-002 limited `skills-pack/` to the single original `repo-layout` skill. The owner asked for
built-in skills that cover the best general practices from public skill collections, including an
invocable repo builder that creates or repairs any repository. Copying third-party skill text is
still forbidden by the public, MIT-clean contract.

## Decision

1. `skills-pack/` ships multiple original, generalized skills. The exact list is owned by
   `bundledSkills` in `layout/repo-layout.manifest.json`.
2. Every bundled skill is authored fresh in original words. Public sources are cited only in
   `docs/research/`; no wording, code, scripts or dictionary text is copied.
3. `skills-pack/<id>/SKILL.md` must exist with frontmatter `name` equal to the directory name.
4. This ADR supersedes ADR-002 clauses 1 and 3. ADR-002 clause 2 still applies: third-party skill
   corpora stay excluded.
5. `universal init` and `universal repo init` copy every bundled skill. `universal repo build`
   adds missing bundled skills without overwriting existing files.

## Consequences

- Positive: users get a coherent, licence-clean pack with repo creation, repair, diagnosis,
  test-first delivery, review, verification, design, docs and handoff coverage.
- Positive: one manifest list drives copy behavior, docs and gate checks.
- Negative: the pack needs upkeep when skills change. Tests and the public gate cover the contract.
- Rejected: copying curated third-party skills. Licence, attribution and drift costs stay high.

## Verification

- `scripts/public-gate.mjs` compares `skills-pack/` directories with `bundledSkills` and checks
  frontmatter names.
- `tests/repo.test.mjs`, `tests/workspace.test.mjs` and `tests/cli.test.mjs` assert that generated
  targets receive every bundled skill.
- `npm run style` checks bundled skill prose against the writing standard.
