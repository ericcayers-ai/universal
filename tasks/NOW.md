# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Expand multi-harness adapters (13 harnesses), vendor-neutral model-class presets (`universal presets` CLI), and portable OpenCode circuit-breaker plugin | maintainers | `src/universal/`, `profiles/`, `docs/`, `tests/`, `scripts/` | verified locally | push to `origin/main` |
| Generalize repo docs, playbooks, blueprints, portability fixes, mobile/media ergonomics, web compliance checklist, one-pass taste lock and public-gate hardening | maintainers | whole repo | verified locally | pushed to `origin/main` |
| npm publish (`universal-agent-workspace@1.0.0`) | maintainers | npm registry | deferred | maintainer logs in and confirms |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-30 | Multi-harness, model-class presets & circuit-breaker expansion (`git diff --check`, `npm test`, `npm run gate`, `npm run verify`, `cybersafe_scan.py`) | 0 | PASS - 79/79 tests, 30/30 gate checks, 12/12 verify, 0/178 cybersafe findings | Expanded `src/universal/harnesses.mjs` from 7 to 13 adapters (+`pi`, `dsh`, `aider`, `cline`, `goose`, `copilot`) and wired portable `profiles/opencode/plugins/circuit-breaker.{ts,mjs}` (`BASH_THRASH`, `SCATTER_SEARCH`, `REREAD_THRASH`, `timeout /t` POSIX guard) into OpenCode connect; added vendor-neutral `profiles/model-presets.json` (`fast-moe-reasoning`, `frontier-planner`, `fast-scout`, `local-constrained`), `src/universal/presets.mjs`, `universal presets` CLI, `docs/MODEL-PRESETS.md`, updated `README.md`, `docs/CLI.md`, `docs/HARNESS-ADAPTERS.md`, `docs/OPENCODE-PROFILE.md`, `docs/SPEC-INDEX.md`, `profiles/opencode/README.md`, `scripts/public-gate.mjs`, and added `tests/presets.test.mjs` + `tests/circuit-breaker.test.mjs` |
| 2026-12-29 | Generalized cross-session updates (`npm test`, `npm run gate`, `npm run verify`, `cybersafe_scan.py`) | 0 | PASS - 72/72 tests, 30/30 gate checks, 12/12 verify, 0/171 cybersafe findings | Added HTTP 402/credit/billing/window-quota/concurrency fallback + `creditCooldownMs` persistence and unexpired-cooldown retention (`model-fallback-core.mjs`, `model-fallback-runtime.mjs`, `tests/fallback.test.mjs`, `tests/plugin-runtime.test.mjs`); tightened `profiles/opencode/AGENTS.md` (20,868 B -> 19,644 B) with cross-session rules while preserving canonical clauses; updated 6 role prompts, 4 playbooks, `docs/PLAN-QUALITY-CONTRACT.md` §7, `docs/WEB-COMPLIANCE-CHECKLIST.md`, `docs/MODEL-ROUTING.md`, `docs/OPENCODE-PROFILE.md`, `docs/VERIFICATION.md`, `docs/EXTENSIONS.md`, `docs/WORKSPACE-PROVENANCE.md`, workspace/repo `AGENTS.md` blueprints, and `repo-layout` workflow/verification references; normalized 8 modified Markdown files to LF |
| 2026-12-28 | Template output-cap default promoted (`npm test`, `npm run gate`, `npm run verify`) | 0 | PASS - 69/69 tests, 29/29 gate, 12/12 verify | Added `tool_output` default 400 lines / 12000 bytes to `profiles/opencode/opencode.template.json`, documented in profile README, asserted in `tests/agents.test.mjs` |
| 2026-12-27 | Full release-prep verification (`npm test`, `npm run gate`, `npm run verify`, `cybersafe_scan.py`, `npm pack --dry-run`) | 0 | PASS - 69/69 tests, gate PASS, 12/12 verify, 0/171 findings, 164 files (196.6 kB packed / 588.4 kB unpacked) | full 46-file combined update + leak/SVG audit clean |
| 2026-12-27 | Baseline before edits (`npm test`, `npm run gate`, `npm run verify`) | 0 | PASS - 68/68 tests, 29/29 gate, 12/12 verify | pre-edit baseline on `df6a263` |
| 2026-12-24 | fresh-context `checker` round 7 | 0 | PASS - no blocking defects on pre-release baseline | see `docs/evidence/2026-12-24-checker-review-round-7.md` |

## Next actions

1. Confirm GitHub Actions `CI` (Node 20 & 22) and `Docs` pass on the pushed commit.
2. Cut a follow-up tagged release (for example `v1.0.1`) or publish to npm when the maintainer asks.

## Blocked / deferred

- npm publication (`universal-agent-workspace@1.0.0`) requires `npm login` (`ENEEDAUTH`).
