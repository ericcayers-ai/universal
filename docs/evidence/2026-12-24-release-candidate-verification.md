# Evidence receipt: release-candidate remediation verification

**Date:** 2026-12-24
**Scope:** whole repository after fixing round-1 and round-2 checker defects (see
[round-1](2026-12-24-checker-review-round-1.md) and
[round-2](2026-12-24-checker-review-round-2.md) notes), including optional
plugin/MCP extension spaces and latest generalized frontend directives.

## Commands and observed results

| Command | Exit | Observed |
|---|---|---|
| `node scripts/run-tests.mjs` | 0 | `tests 61`, `pass 61`, `fail 0` |
| `node scripts/public-gate.mjs` | 0 | all checks PASS including goal/tool routing, extensions and target-root roster/role-table parity checks |
| `node scripts/run-tests.mjs` | 0 | `tests 62`, `pass 62`, `fail 0` including canonical 8-state parity, profile dedupe, target-root roster probes and `.env.example` allow checks |
| `node scripts/verify.mjs` | 0 | all 12 smoke checks PASS including generated gate and spaced-path scaffold tests |
| `python -X utf8 <cybersafe-scan> .` | 0 | `Scanned 159 files ... Findings: 0` |
| `node --experimental-strip-types` plugin entry + runtime import | 0 | TS entry `setup` function, runtime `attachModelFallback` function |

## Notes

- Hook-level mock-context tests cover the fallback runtime (starter disable, unmanaged provider
  passthrough, model-listing failure leaving state/decision untouched, switch failure leaving
  decision untouched, exhausted-route suppression, subagent inheritance).
- Generated scaffold tests cover paths with spaces and non-ASCII characters, starter eval prompt
  references and both generated gates.
- Workspace init tests cover `mcp/README.md`, `mcp/servers.example.json`, `plugins/README.md`.
- Independent checker round 4 is pending on the remediation commit; its verdict is recorded
  separately before any push or publication. Push was not performed.
