# Verification

## Commands

```bash
npm test          # node --test tests/*.test.mjs (unit, integration, gate tests)
npm run gate      # node scripts/public-gate.mjs (hygiene, licence, secrets, consistency)
npm run style     # node scripts/doc-style.mjs (Simplified Technical English on enforced scope)
npm run verify    # node scripts/verify.mjs (tests + gate + style + CLI/scaffold smoke)
```

Run all four after any change. `npm run verify` is the single command CI and reviewers use.

## What each layer proves

| Layer | Script / suite | Proves |
|---|---|---|
| Public gate | `scripts/public-gate.mjs` | Required files exist; no secrets, personal paths, PII placeholders, third-party skills, vendor model pins in role files, hashed banned project identifiers in playbooks/profiles/skills/blueprints, oversized binaries; `skills-pack/` matches manifest `bundledSkills` with matching frontmatter names; roster roles/tables and directive markers match disk; every bundled skill appears in `docs/SKILLS-PACK.md`; writing-standard wiring; research has >= 10 cited sources; local Markdown links resolve; layout exclusions recorded; blueprint matches required-file manifest; writing standard passes on enforced scope |
| Writing-standard gate | `scripts/doc-style.mjs` (pure checks in `src/universal/style.mjs`) | Instruction length, descriptive sentence length, filler words, ambiguous connectors, semicolons, em dashes and slash pairs on bundled skills and writing-standard guides; CLI `universal style [paths...]` |
| Plan-quality gate | `scripts/plan-gate.mjs` | Full-redo/supplement plan floors, live governing-spec SHA-256 check, 10-section spine, 17 per-task fields, `path:line` density, companion task-spec JSON schema (`>= 8 KB/task`) and task/`AC` id parity |
| Unit/integration tests | `tests/*.test.mjs` | Fallback planner decisions, mock-context plugin hook runtime (starter disable, unmanaged passthrough, list/switch failure, exhausted route, inheritance), starter-config detection, harness detection/plan/apply safety, workspace init non-destructive behavior incl. built-in skills and mcp/plugins slots, repo scaffold + generated gates (including spaced/non-ASCII paths), repo audit/build create, repair, adoption, idempotence and dry-run safety, style checker and CLI, skills list/show and version JSON CLI, roster parity/secret denies, canonical 8-state and no-duplicate profile checks, CLI exit codes, public-gate failure on planted defects, resync audit |
| Generated scaffold check | `tests/repo.test.mjs` + `scripts/verify.mjs` | `universal repo init` and `repo build` in a temp directory yield a repository whose own `scripts/gate.mjs` and `scripts/docs_gate.mjs` pass, whose docs links resolve, and whose starter eval references exist |
| CLI smoke | `scripts/verify.mjs` | `doctor`, `agents`, `skills`, `layout`, `fallback validate/plan`, `harness connect` dry-run, `repo init`, `repo audit`, `repo build` dry-run and apply, `repo verify` on fresh and adopted repos, writing-standard gate |
| Security scan | `npm run gate` plus static secret/hygiene scan or ecosystem audit (e.g., `npm audit`, `gitleaks`, or equivalent) on changed surface | No injected secrets, unsafe SQL, path or archive issues (run at release and when touching file/network handling) |

## Diagnose the instrument before chasing a red gate

When a gate or test fails unexpectedly, reproduce the underlying capability directly before
editing production code:

- Check fixture integrity (for example `export-ignore` archive omissions or stale snapshots).
- Check line endings (`LF` vs `CRLF`) when patches fail to match or introduce spurious diffs.
- Keep captured logs and temporary artifacts **outside** repositories whose gates scan the tree.
- Check platform/parallelism artifacts (for example Windows debug-build stack overflows under
  default parallel test harnesses that pass single-threaded).
- On public web checks, inspect real deployed headers and run Chromium, Firefox and WebKit smoke
  checks plus HTML validation where available.

## Gate failure is expected on defects

Tests include planted-defect cases proving the public gate fails on personal paths, secrets,
literal placeholder strings, oversized files, missing required files and invalid rosters. A gate
that cannot fail is not evidence.

## Release verification

Before any push or publication:

1. `npm test`, `npm run gate`, `npm run style` and `npm run verify` pass on the clean checkout.
2. No untracked build artifacts, `.handoff/` or temporary files; `git status` is clean.
3. Review receipts in [evidence/](evidence/README.md) and the pre-ship template in
   [templates/pre-ship-review.md](templates/pre-ship-review.md).
4. Independent finish check by a fresh-context reviewer against the repository and task
   requirements.
5. Explicit owner approval recorded for push/publication.

## Blocked checks

Record hardware-, licence- or environment-blocked checks under Blocked with the exact reason and
the exact local command to verify later. Never report a blocked or unrun check as passing.
