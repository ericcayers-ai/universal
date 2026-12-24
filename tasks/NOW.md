# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Round-4 checker defects fixed (exact capability-cell parser + role set, web=true conflict validation, truthful receipts) plus non-blocking wording syncs | maintainers | whole repo | verified locally; committed at HEAD | fresh-context checker round 5 |
| Publish verified HEAD to a PRIVATE GitHub repository for owner review | maintainers | repository remote | blocked on round-5 PASS | owner-approved private push via gh |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 63 tests, 63 pass, 0 fail | includes exact table-capability parser probes, web conflict probes, target-root roster probes, `.env.example` allow negative/positive checks, plugin hook runtime probes, canonical state/dedupe/extension checks |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - all checks including target-root exact role/capability parity and web-conflict validation | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 160 files | round-4 remediation tree |
| 2026-12-24 | `node --experimental-strip-types` import of `model-fallback.ts` + runtime import | 0 | TS entry setup function; runtime `attachModelFallback` function | plugin entry/runtime check |
| 2026-12-24 | fresh-context `checker` round 4 | - | FAIL - 3 blocking defects + 3 non-blocking notes (all fixed at HEAD; see round-4 evidence) | round-5 re-audit required |

## Next actions

1. Run fresh-context `checker` round 5 on HEAD (no further commits planned before it returns).
2. On PASS: record the round-5 receipt, check the release review box, commit the receipt, then
   publish HEAD to a PRIVATE GitHub repository (owner-approved) and report the URL.
   On FAIL: fix every blocking defect inside plan/playbook rules and re-audit with a new checker.

## Blocked

- Private GitHub publication waits for round-5 PASS; making the repository public or publishing to
  npm still requires separate explicit owner approval.
