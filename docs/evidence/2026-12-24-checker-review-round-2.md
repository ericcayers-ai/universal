# Checker review round 2 and remediation

**Date:** 2026-12-24
**Verdict:** FAIL (round 2, commit `f79dcc1`) - N/A (not a frontend implementation).

## Defects reported and resolved in the round-2 remediation

| # | Defect | Fix |
|---|---|---|
| 1 | Plugin runtime edge cases: failed `switchModel` suppressed rate-limit retry on non-exhausted routes; failed model listing still wrote cooldown state; pure helpers had no hook-level tests | Extracted mockable runtime (`profiles/opencode/plugins/model-fallback-runtime.mjs`); thin TS entry loads config only; list failure returns before planning/state update; switch failure logs and leaves `event.decision` untouched; rate-limit retry suppressed only by `shouldSuppressRateLimitRetry` on exhausted configured route; hook-level tests with mock ctx cover starter, unmanaged, list-failure+recovery, switch-failure, exhausted route and subagent inheritance; connector copies all three plugin files; docs updated |
| 2 | Named Slot A-D capability roles and explicit Disallowed boundaries missing from stages without visual slots; cardinality/conditional rules incomplete | Every stage in `FRONTEND-OVERHAUL.md` (5) and `PRODUCT-UX-OVERHAUL.md` (6) now has explicit Slot A-D entries with pick-exactly-1 / at-most-1 / conditional / CLI-only / N/A rules and an explicit `Disallowed` bullet (20 and 24 slot entries, 5 and 6 Disallowed bullets) |
| 3 | Three contradictory eight-state definitions across playbooks/planner/blueprint | Canonical list fixed everywhere: `default, hover, focus-visible, active, disabled, loading, error and success/empty`; restructured PRODUCT Stage 1 axis 4, Stage 3 task 5, Stage 4 task 3, Stage 6 stress and `frontend-planner.md`; parity test asserts the canonical phrase in FRONTEND, PRODUCT (>=4 uses), planner and blueprint DESIGN |
| 4 | Seven roles lacked SSH-key read denies; role secret test was vacuous | Added `*/.ssh/*`, `*id_rsa*`, `*id_ed25519*` (plus the five standard globs and `.env.example` allow) to all eight roles; `validateRoster` enforces all eight secret globs with negative test; shipped-role test asserts edit/web/shell/question/subagent and every secret read deny with `permissionsForFile` |
| 5 | Profile preferences duplicated rules (capability discovery, real-CLI verification, process cleanup, plan-conformance loop, identity protocol twice); blueprint/workspace summaries restated routing rules | Deduplicated `profiles/opencode/AGENTS.md` to single canonical statements (identity protocol once with generalized ledger schema, plan-conformance loop once); removed repeated bullets and added single-line cross-references; workspace/repo blueprint AGENTS now point to the installed profile instead of restating rules; test asserts single occurrences |
| 6 | Stale/overstated receipts and docs (`150` files vs `151`, conflicting review/pre-check status, next step said commit after commit, nonexistent `docs_drift`, provenance overclaimed audit/gate behavior, verification scope wording) | Receipts updated to current outputs (`61` tests, `157` cybersafe files); `tasks/NOW.md` next steps rewritten; `PUBLIC-RELEASE` review remains unchecked pending round 3; `SELF-GOVERNANCE` references only real gate checks; provenance matches exact resync-audit and public-gate behavior; `VERIFICATION` scope matches widened gate (project ids checked under playbooks/profiles/skills/blueprints; model pins in role files; role id table parity) |
| 7 | Install prompt line still had bare `universal doctor` | Changed to `node bin/universal.mjs doctor`; all prompt commands use the checkout CLI form |

## Additional owner requests folded into the same remediation

- Optional plugins and MCP/tool servers left as documented, disabled, secret-free spaces:
  `docs/EXTENSIONS.md`, workspace `mcp/README.md`, `mcp/servers.example.json`,
  `plugins/README.md`, profile rules (`## Optional plugins and MCP / tool servers`), and install
  prompt steps asking the owner before installing/enabling anything (generalized categories such
  as codebase knowledge/memory graph, browser inspection, docs lookup, issue tracker, read-only
  database inspection, design tooling, observability, package/licence lookup).
- Latest live frontend directives reflected generalized: exact
  `Identity / anti-convergence: PASS | FAIL` verdict, narrow legacy-plan identity bridge
  (identity card + divergence record + swap-test + coverage log, <=900 words / 8 KB, no
  redesign/redo), and frontend-planner cap overrun considered a failed run.

## Verification after remediation

- `node scripts/run-tests.mjs` -> exit 0, 61 tests, 61 pass, 0 fail.
- `node scripts/public-gate.mjs` -> exit 0, all checks PASS.
- `node scripts/verify.mjs` -> exit 0, all 12 smoke checks PASS.
- `python -X utf8 <cybersafe-scan> .` -> exit 0, 0 findings across 158 files.
- `node --experimental-strip-types` plugin entry/runtime import -> exit 0.
- npm test / gate / verify in CI matrix remain unchanged commands.

A fresh-context checker round 3 is required on the remediation commit before completion.
