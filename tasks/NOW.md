# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Checker round-6 PASS recorded on `aeb8cef`; prompt/setup audit blockers fixed (workspace connect command, shell/gate wording, missing-ledger fallback + private ledger template, shell-security qualification, prompt trims, role budgets, template test + prompt-size ceiling) | maintainers | whole repo | verified locally; committing at HEAD | fresh-context checker round 7 |
| Publish verified HEAD to a PRIVATE GitHub repository for owner review | maintainers | repository remote | blocked on round-7 PASS | owner-approved private push via gh |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 64 tests, 64 pass, 0 fail | adds opencode template schema/secret-glob test; prompt-audit changes keep all earlier probes passing |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - all checks including prompt-size budget and identity/extension checks | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 164 files | prompt-audit remediation tree |
| 2026-12-24 | fresh-context `checker` round 6 on `aeb8cef` | 0 | PASS - no blocking defects, all 11 requirement groups PASS | see round-6 evidence |
| 2026-12-24 | prompt/setup audit (read-only reviewer, in the spirit of the shared reel; no external tool embedded) | - | 4 blocking findings + trims fixed; see prompt-setup-audit evidence | reel/tool not included in repo |

## Next actions

1. Run fresh-context `checker` round 7 on HEAD after committing prompt-audit remediation.
2. On PASS: record round-7 receipt, check release review box, commit receipt, then publish HEAD to
   a PRIVATE GitHub repository and report the URL.
   On FAIL: fix blocking defects and re-audit with a new checker before publishing.

## Blocked

- Private GitHub publication waits for round-7 PASS; making the repository public or publishing to
  npm still requires separate explicit owner approval.
