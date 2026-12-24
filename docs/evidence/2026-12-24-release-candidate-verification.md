# Evidence receipt: release-candidate remediation verification

**Date:** 2026-12-24
**Scope:** whole repository after fixing the round-1 checker blocking defects (see
[checker-review-round-1.md](2026-12-24-checker-review-round-1.md)).

## Commands and observed results

| Command | Exit | Observed |
|---|---|---|
| `node scripts/run-tests.mjs` | 0 | `tests 52`, `pass 52`, `fail 0` |
| `node scripts/public-gate.mjs` | 0 | all checks PASS, including goal-routing/token/tool discipline directives |
| `node scripts/verify.mjs` | 0 | all 12 smoke checks PASS including generated gate and spaced-path coverage |
| `python -X utf8 <cybersafe-scan> .` | 0 | `Scanned 150 files ... Findings: 0` |
| `node --experimental-strip-types` plugin import | 0 | `plugin default: object id: model-fallback` |

## Notes

- Public gate negative tests prove failure on personal paths, fake secret tokens, literal
  placeholder strings, extra third-party skill directories, missing files, oversized files,
  broken links and roster/doc drift.
- Generated scaffold tests cover a repository path with spaces and non-ASCII characters and
  starter eval prompt references.
- Fresh-context checker round 2 is required on the remediation commit; its verdict is recorded
  separately.
- Push, remote creation and publication were not performed; they require explicit owner approval.
