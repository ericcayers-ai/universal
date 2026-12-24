# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Checker round-1 blocking defects fixed (gate path, fallback plugin/starter, role secret denies, slot definitions/approval gate, install prompt, starter prompt file, receipts) | maintainers | whole repo | verified locally | fresh-context checker round 2 |
| Owner decision: publication / remote / npm release | owner | - | blocked on owner | explicit approval |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 52 tests, 52 pass, 0 fail | includes fallback starter/retry helpers, secret-deny parity, spaced-path scaffold gates, prompt-ref check |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - all checks incl. goal routing/token/tool discipline directives | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate in spaces-safe runner | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 150 files | after remediation edits |
| 2026-12-24 | `node --experimental-strip-types -e "import('./profiles/opencode/plugins/model-fallback.ts')"` | 0 | plugin module imports, default object id `model-fallback` | syntax/import check |
| 2026-12-24 | `node scripts/resync-audit.mjs --live <live-workspace> --json` | 0 | read-only; 46 live entries, 26 shipped, 12 known exclusions; live-only drift bin, HARNESS.md, identity-facets.md, manifest.json, SOUL.md | nothing copied |
| 2026-12-24 | fresh-context `checker` round 1 | - | FAIL - 7 blocking defects (all fixed, see evidence round-1 note) | re-audit required |

## Next actions

1. Commit these fixes; run fresh-context `checker` round 2 on the new commit.
2. If PASS: record the receipt, check the release review box, commit the receipt, and stop.
   If FAIL: fix blocking defects inside plan/playbook rules and re-audit.

## Blocked

- Push, remote creation and npm publication: requires explicit owner approval.
