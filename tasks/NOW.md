# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Generalize repo docs, playbooks, blueprints, portability fixes, mobile/media ergonomics, web compliance checklist, one-pass taste lock and public-gate hardening | maintainers | whole repo | verified locally | pushed to `origin/main` |
| npm publish (`universal-agent-workspace@1.0.0`) | maintainers | npm registry | deferred | maintainer logs in and confirms |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-28 | Template output-cap default promoted (`npm test`, `npm run gate`, `npm run verify`) | 0 | PASS - 69/69 tests, 29/29 gate, 12/12 verify | Added `tool_output` default 400 lines / 12000 bytes to `profiles/opencode/opencode.template.json`, documented in profile README, asserted in `tests/agents.test.mjs` |
| 2026-12-27 | Full release-prep verification (`npm test`, `npm run gate`, `npm run verify`, `cybersafe_scan.py`, `npm pack --dry-run`) | 0 | PASS - 69/69 tests, gate PASS, 12/12 verify, 0/171 findings, 164 files (196.6 kB packed / 588.4 kB unpacked) | full 46-file combined update + leak/SVG audit clean |
| 2026-12-27 | Baseline before edits (`npm test`, `npm run gate`, `npm run verify`) | 0 | PASS - 68/68 tests, 29/29 gate, 12/12 verify | pre-edit baseline on `df6a263` |
| 2026-12-24 | fresh-context `checker` round 7 | 0 | PASS - no blocking defects on pre-release baseline | see `docs/evidence/2026-12-24-checker-review-round-7.md` |

## Next actions

1. Confirm GitHub Actions `CI` (Node 20 & 22) and `Docs` pass on the pushed commit.
2. Cut a follow-up tagged release (for example `v1.0.1`) or publish to npm when the maintainer asks.

## Blocked / deferred

- npm publication (`universal-agent-workspace@1.0.0`) requires `npm login` (`ENEEDAUTH`).
