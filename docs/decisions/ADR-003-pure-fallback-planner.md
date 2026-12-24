# ADR-003: Share one pure model-fallback planner across plugin, CLI and tests

**Status:** accepted
**Date:** 2026-12-24
**Deciders:** maintainers

## Context

Fallback routing logic is easy to duplicate between a harness plugin and CLI tooling, leading to
drift and untestable behavior.

## Decision

1. `profiles/opencode/plugins/model-fallback-core.mjs` contains the pure planner: config
   validation, failure classification, candidate matching (`-free`/`:free` stripping, id/tail
   matching), variant preservation, cooldown checks, ordered route walking and subagent
   inheritance. No I/O, no clock; callers pass available models, state and `now`.
2. The OpenCode plugin handles only harness I/O: config file resolution, model list, session
   switch and subagent override.
3. The CLI (`universal fallback validate|plan`) and `tests/fallback.test.mjs` import the same
   module. Provider ids in the starter config are placeholders, never vendor pins.

## Consequences

- Positive: one tested decision core; offline prediction; no vendor lock-in.
- Negative: plugin must adapt to harness hook API changes.
- Rejected: embedding logic only in the TypeScript plugin (not testable from zero-dep Node).

## Verification

- `npm test` covers cooldown, family match, default models, variant support, stop conditions,
  invalid configs and subagent inheritance.
- `node scripts/verify.mjs` runs `fallback validate` and a deterministic `fallback plan`.
