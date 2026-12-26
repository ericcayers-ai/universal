# Checker review round 1 and remediation

**Date:** 2026-12-24
**Verdict:** FAIL (round 1, commit `fe8a4e0`) - N/A identity/anti-convergence (not a frontend
implementation).

## Blocking defects reported in round 1 (commit fe8a4e0) and status

Round-1 remediation was committed in `f79dcc1`. Round 2 found residual gaps in items #2 and #4
(and tightenings in #3, #5, #6); those residuals were completed in the round-2 remediation (see
[round-2 receipt](2026-12-24-checker-review-round-2.md)).

| # | Defect | Fix |
|---|---|---|
| 1 | Generated `scripts/docs_gate.mjs` failed when the repository path contained spaces or percent-encoding | Root now resolves with `fileURLToPath(import.meta.url)`; test scaffolds into `my project café` and runs both generated gates |
| 2 | Plugin suppressed native rate-limit retries for unmanaged providers (`provider-not-in-route`) and when model listing failed; starter config validated so plugin did not disable itself | Pure helpers `isStarterConfig` and `shouldSuppressRateLimitRetry`; plugin disables on starter placeholders and never overrides retries for unmanaged providers or failed model listing; docs and tests updated |
| 3 | `architect`, `code-reviewer`, `frontend-planner`, `oracle` lacked secret-file read denies | Standard `.env`, `.env.*`, `*auth.json`, `*.pem`, `*.key` denies + `.env.example` allow added to all four; `validateRoster` enforces secret denies for every role with test |
| 4 | Per-stage named Slot A-D capability roles, cardinality/conditional rules and per-stage `Disallowed` boundaries omitted; optional post-Stage-1 human approval gate missing; duplicate identity law in `FRONTEND-OVERHAUL.md` | General slot rules and per-stage Slot/Disallowed blocks added to `FRONTEND-OVERHAUL.md` (Stages 1-5) and `PRODUCT-UX-OVERHAUL.md` (Stages 1-6); optional approval gate added to `EXECUTION-PROTOCOL.md` and both playbooks; duplicate removed; state labels corrected to eight states with success/empty |
| 5 | Release checklist pre-checked independent review while status/worklist said pending; stale file count in receipt | `PUBLIC-RELEASE.md` review item unchecked pending a new checker receipt; receipts updated to current commands/results; final receipt added after re-audit |
| 6 | Install prompt ran bare `repo verify` (defaults to cwd) and mixed CLI forms | Prompt now uses `node bin/universal.mjs repo init <repo-dir> ...` and `repo verify <repo-dir>` consistently |
| 7 | Starter eval config referenced missing `prompts/primary/example.txt` | Added starter prompt file, added to required blueprint files, and test asserts every prompt reference resolves |

## Non-blocking notes also addressed

- Adapter instruction wording no longer claims roles are copied for instruction-only harnesses and
  references the checkout CLI path.
- `HARNESS-OPTIMIZATION.md` self-governance section moved after the final stage/reference.
- `tests/harnesses.test.mjs` temporary directory now cleaned in `finally`.

## Remediation verification (after round-1 fixes in f79dcc1)

- `node scripts/run-tests.mjs` -> exit 0, 52 tests, 52 pass, 0 fail.
- `node scripts/public-gate.mjs` -> exit 0, all checks PASS.
- `node scripts/verify.mjs` -> exit 0, all 12 smoke checks PASS.
- `python -X utf8 <cybersafe-scan> .` -> exit 0, 0 findings across 151 files (at f79dcc1).

Round-2 checker review returned FAIL with residual defects; see the round-2 receipt for the
current remediation and verification (61 tests, 158 cybersafe files).
