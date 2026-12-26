# Checker review round 4 and remediation

**Date:** 2026-12-24
**Verdict:** FAIL (round 4, commit `51d3e1c`) - `Identity / anti-convergence: N/A` (not a frontend
implementation).

## Defects reported and resolved in the round-4 remediation

| # | Defect | Fix |
|---|---|---|
| 1 | Public-gate capability table check used substring checks (`web` matched `no-web`, `shell` matched `no-shell`) and did not require the exact role set or parse the Capabilities cell | Added `parseCapabilityTable` that locates the `Capabilities` column from the table header, strips parenthetical notes, splits cells into tokens and requires exact set equality with the expected three capability tokens (write or read-only; web or no-web; shell or no-shell) for exactly the eight expected roles in both profile and docs tables; planted regression tests cover `web`->`no-web`, `shell`->`no-shell` in both tables |
| 2 | `validateRoster` did not reject `web: true` when the role file denies `webfetch`/`websearch` | Added `web=true conflicts with web deny` validation with direct `validateRoster` negative test and target-root `runPublicGate` integration test (oracle web true while role denies web) |
| 3 | Release-candidate receipt retained a stale `tests 61` row and round-1/2-only scope | Rewrote the receipt for current HEAD: single `tests 63` row, scope covers rounds 1-4 with links, and the round-4 receipt is recorded |

## Non-blocking notes also addressed

- Legacy-plan supplement summaries in `EXECUTION-PROTOCOL.md` and `docs/AGENT-ROSTER.md` now include
  the about-20-tool-call cap and failed-run conditions for over-budget plans, duplicate re-briefs
  and redoing valid work.
- `docs/AGENT-ROSTER.md` permission summary includes `*.env.*` and the `*.env.example` allow.
- `skills-pack/repo-layout/SKILL.md` describes `scripts/gate.mjs` accurately: it runs the docs
  gate and required-file/worklist checks, with real project checks added as they exist (shipped as
  commented examples).

## Verification after round-4 remediation

- `node scripts/run-tests.mjs` -> exit 0, 63 tests, 63 pass, 0 fail.
- `node scripts/public-gate.mjs` -> exit 0, all checks PASS.
- `node scripts/verify.mjs` -> exit 0, 12 smoke checks PASS.
- `python -X utf8 <cybersafe-scan> .` -> exit 0, 0 findings across 160 files.
- `node --experimental-strip-types` plugin entry/runtime import -> exit 0.

A fresh-context checker round 5 is required on the remediation commit before completion and
private publication.
