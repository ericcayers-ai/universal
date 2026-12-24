# Evidence receipt: release-candidate remediation verification

**Date:** 2026-12-24
**Scope:** whole repository at the final remediation state covering checker rounds 1-7, prompt/setup
audit fixes and the final receipt commit (see
[round-1](2026-12-24-checker-review-round-1.md),
[round-2](2026-12-24-checker-review-round-2.md),
[round-3](2026-12-24-checker-review-round-3.md),
[round-4](2026-12-24-checker-review-round-4.md),
[round-5](2026-12-24-checker-review-round-5.md),
[round-6](2026-12-24-checker-review-round-6.md),
[round-7](2026-12-24-checker-review-round-7.md) and
[prompt-setup audit](2026-12-24-prompt-setup-audit.md) notes), including optional
plugin/MCP extension spaces and latest generalized frontend directives.

## Commands and observed results (current HEAD)

| Command | Exit | Observed |
|---|---|---|
| `node scripts/run-tests.mjs` | 0 | `tests 64`, `pass 64`, `fail 0` including canonical 8-state parity, profile dedupe, target-root roster table-capability probes, permission-order/override/bogus-effect probes, exact `.env`/`.env.*` denies and `*.env.example` allow checks, template schema/secret-glob check |
| `node scripts/public-gate.mjs` | 0 | all checks PASS including goal/tool routing, extensions, target-root roster/role-table exact capability parity, permission-override validation and prompt size budget |
| `node scripts/verify.mjs` | 0 | all 12 smoke checks PASS including generated gate and spaced-path scaffold tests |
| `python -X utf8 <cybersafe-scan> .` | 0 | `Scanned 165 files ... Findings: 0` |
| `node --experimental-strip-types` plugin entry + runtime import | 0 | TS entry `setup` function, runtime `attachModelFallback` function |

## Notes

- Hook-level mock-context tests cover the fallback runtime (starter disable, unmanaged provider
  passthrough, model-listing failure leaving state/decision untouched, switch failure leaving
  decision untouched, exhausted-route suppression, subagent inheritance).
- Generated scaffold tests cover paths with spaces and non-ASCII characters, starter eval prompt
  references and both generated gates.
- Workspace init tests cover `mcp/README.md`, `mcp/servers.example.json`, `plugins/README.md` and
  the blank private `identity/FRONTEND-IDENTITIES.md` template.
- Independent checker round 7 PASSED on `6982bfe`; this receipt commit adds only documentation.
  Deterministic gates were re-run on this final tree before private GitHub publication.
