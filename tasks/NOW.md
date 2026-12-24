# Live worklist

Single source of truth for what is happening now and what comes next in this repository. Update
after every verification run with the exact command and result.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Release candidate 1.0.0 built, gated and ready for review | maintainers | whole repo | verified locally | independent fresh-context checker review |
| Owner decision: publication / remote / npm release | owner | - | blocked on owner | explicit approval |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| 2026-12-24 | `node scripts/run-tests.mjs` | 0 | PASS - 48 tests, 48 pass, 0 fail | node:test suites: fallback, agents/roster, harnesses, workspace, repo, CLI, public gate |
| 2026-12-24 | `node scripts/public-gate.mjs` | 0 | PASS - required files, MIT licence, 0 secret hits, 0 personal paths, 0 placeholder/token leaks, 0 oversized/binary issues, 0 banned identifiers, links resolve, 8 roles valid, directives present, 10 GitHub citations, install prompt present, manifest aligned | see docs/evidence/ |
| 2026-12-24 | `node scripts/verify.mjs` | 0 | PASS - tests, public gate, CLI doctor/agents/layout/fallback validate+plan, init, connect dry-run (nothing written), repo init/verify, generated gate | smoke in OS temp dir |
| 2026-12-24 | `python -X utf8 <cybersafe>/scripts/cybersafe_scan.py .` | 0 | 0 findings across 149 files | pre-commit scan; rerun after final docs/tests |
| 2026-12-24 | `node scripts/resync-audit.mjs --live <live-workspace> --json` | 0 | read-only; 46 live entries, 26 shipped, 12 known exclusions; live-only drift: bin, HARNESS.md, identity-facets.md, manifest.json, SOUL.md; identity/ maps to new workspace identity entry | nothing copied; see docs/WORKSPACE-PROVENANCE.md |
| pending | fresh-context `checker` review | - | - | record verdict and any remediation |

## Next actions

1. Record independent fresh-context checker verdict; fix blocking findings and re-run gates.
2. Commit the clean tree as Universal Contributors; do not push or publish.
3. Await explicit owner approval for remote/publication.

## Blocked

- Push, remote creation and npm publication: requires explicit owner approval.
