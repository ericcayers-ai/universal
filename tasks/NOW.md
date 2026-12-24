# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Independent checker round-2 defects fixed (plugin runtime/hooks, per-stage slots/Disallowed, canonical 8 states, SSH secret denies, profile dedupe, receipts, install prompt) plus optional plugin/MCP extension spaces and latest live directives | maintainers | whole repo | verified locally | fresh-context checker round 3 |
| Owner decision: publication / remote / npm release | owner | - | blocked on owner | explicit approval |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 61 tests, 61 pass, 0 fail | adds plugin hook runtime probes, SSH secret-deny parity, canonical 8-state parity, profile dedupe, spaced-path gates, extension slots |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - all checks incl. goal/tool routing, extensions and scoped identifier checks | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 158 files | round-2 remediation tree |
| 2026-12-24 | `node --experimental-strip-types` import of `model-fallback.ts` + runtime import | 0 | TS entry setup function; runtime `attachModelFallback` function | plugin entry/runtime check |
| 2026-12-24 | fresh-context `checker` round 2 | - | FAIL - 7 blocking defects (fixed locally; see round-2 evidence) | round-3 re-audit required after commit |

## Next actions

1. Commit the round-2 remediation; run fresh-context `checker` round 3 on that commit.
2. On PASS: add the round-3 receipt, check the release review box, commit the receipt and stop.
   On FAIL: fix blocking defects inside plan/playbook rules and re-audit.

## Blocked

- Push, remote creation and npm publication: requires explicit owner approval.
