# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Prepare `v1.0.0` public release (scrub private IDs + hashed gate, generalize plan-quality contract/gate, bump Actions v7, SVG brand assets + README polish, harden `.gitignore`s) | maintainers | whole repo | verified locally | squash clean commit, push private, confirm CI, flip public & tag `v1.0.0` |
| GitHub public release (`v1.0.0`, description, topics, private vulnerability reporting) | owner-approved | GitHub repo | ready to execute | verify live URL & Actions CI |
| npm publish (`universal-agent-workspace@1.0.0`) | owner | npm registry | deferred | owner runs `npm login` and confirms |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-26 | `node scripts/run-tests.mjs` | 0 | PASS - 68 tests, 68 pass, 0 fail | includes hashed banned-ID test, `plan-gate.test.mjs`, roster/permission/plugin/workspace/repo suites |
| 2026-12-26 | `node scripts/public-gate.mjs` | 0 | PASS - all checks incl. 5 brand SVGs, `PLAN-QUALITY-CONTRACT.md`, `plan-gate.mjs`, salted SHA-256 banned-ID check | prompt budgets within limits (`AGENTS.md` 20,116 / 22,000 B; `frontend-planner.md` 8,946 / 12,000 B) |
| 2026-12-26 | `node scripts/verify.mjs` | 0 | PASS - 12 smoke checks incl. generated gate | temp-dir scaffold & CLI smoke |
| 2026-12-26 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 168 files | static security scan |
| 2026-12-26 | `npm pack --dry-run` | 0 | 161 files, 181.7 kB packed / 571.4 kB unpacked | includes `assets/` |
| 2026-12-26 | `.gitignore` probe audit | 0 | 19/19 root secret/OS/IDE probes ignored, 3/3 safe kept; 7/7 workspace private/local probes ignored, 5/5 safe kept | root, `blueprints/repo/`, `blueprints/workspace/` |
| 2026-12-24 | fresh-context `checker` round 7 | 0 | PASS - no blocking defects on pre-squash baseline | see `docs/evidence/2026-12-24-checker-review-round-7.md` |

## Next actions

1. Squash repository to one clean neutral `v1.0.0` commit while still private and run full
   git-object leak scan across the new commit.
2. Push to `origin/main` (private), close superseded Dependabot PRs #1 and #2, confirm GitHub
   Actions CI & Docs pass on Node 20 and 22.
3. Flip `ericcayers-ai/universal` to `PUBLIC`, update description/topics, enable private
   vulnerability reporting, tag `v1.0.0` and create the `v1.0.0` GitHub Release.

## Blocked / deferred

- npm publication (`universal-agent-workspace@1.0.0`) requires `npm login` (`ENEEDAUTH`).
