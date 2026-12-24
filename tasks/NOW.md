# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Release candidate verified: checker round 7 PASS on `6982bfe`; prompt/setup audit blockers fixed; final receipt commit | maintainers | whole repo | verified locally | publish HEAD to a PRIVATE GitHub repository |
| Publish verified HEAD to a PRIVATE GitHub repository for owner review | maintainers | repository remote | ready / owner-approved | `gh repo create --private` + push; report URL |
| Public release / npm publish / visibility change | owner | - | blocked on owner review | separate explicit approval |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 64 tests, 64 pass, 0 fail | includes template schema/secret-glob test, permission-order/override/bogus-effect probes, target-root roster/table probes, plugin runtime probes, canonical state/dedupe/extension checks |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - all 29 checks including prompt-size ceiling, target-root roster/role parity and permission validation | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 165 files | final receipt tree |
| 2026-12-24 | fresh-context `checker` round 6 on `aeb8cef` | 0 | PASS - no blocking defects, all 11 requirement groups PASS | see round-6 evidence |
| 2026-12-24 | prompt/setup audit (read-only reviewer; generalized in the spirit of the shared reel, no external tool embedded) | - | 4 blocking findings + trims fixed; see prompt-setup-audit evidence | fixed in `6982bfe` |
| 2026-12-24 | fresh-context `checker` round 7 on `6982bfe` | 0 | PASS - no blocking defects; 64/64 tests; 0 findings across 164 files at audit | see round-7 evidence; final docs receipt commit re-verified with deterministic gates |

## Next actions

1. Confirm final HEAD gates pass and tree is clean.
2. Publish HEAD to a PRIVATE GitHub repository (`gh repo create ... --private --source . --remote
   origin --push`) and report the private repository URL to the owner.
3. Stop there: keep repository private; no npm publish or visibility change without further owner
   approval.

## Blocked

- Public release, repository visibility change and npm publication require separate explicit owner
  approval after review.
