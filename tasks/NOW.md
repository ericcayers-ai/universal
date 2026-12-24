# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Round-5 checker defects fixed (ordered/validated frontmatter permissions with reject-allow overrides and body-ignored parsing, exact `.env`/`.env.*` secret globs + `*.env.example` allow alignment across roles/validator/template/tests/docs, truthful receipt) | maintainers | whole repo | verified locally; committed at HEAD | fresh-context checker round 6 |
| Publish verified HEAD to a PRIVATE GitHub repository for owner review | maintainers | repository remote | blocked on round-6 PASS | owner-approved private push via gh |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 63 tests, 63 pass, 0 fail | includes permission override/order/bogus-effect/body-injection probes, exact glob checks, target-root roster/table probes, plugin runtime probes, canonical state/dedupe/extension checks |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - all checks including target-root exact role/capability parity and permission validation | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 161 files | round-5 remediation tree |
| 2026-12-24 | `node --experimental-strip-types` import of `model-fallback.ts` + runtime import | 0 | TS entry setup function; runtime `attachModelFallback` function | plugin entry/runtime check |
| 2026-12-24 | fresh-context `checker` round 5 | - | FAIL - 2 blocking defects + 2 non-blocking notes (all fixed at HEAD; see round-5 evidence) | round-6 re-audit required |

## Next actions

1. Run fresh-context `checker` round 6 on HEAD (no further commits planned before it returns).
2. On PASS: record the round-6 receipt, check the release review box, commit the receipt, then
   publish HEAD to a PRIVATE GitHub repository (owner-approved) and report the URL.
   On FAIL: fix every blocking defect inside plan/playbook rules and re-audit with a new checker.

## Blocked

- Private GitHub publication waits for round-6 PASS; making the repository public or publishing to
  npm still requires separate explicit owner approval.
