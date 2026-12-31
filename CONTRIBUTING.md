# Contributing to Universal

Thanks for helping improve Universal. The project is intentionally small: zero runtime
dependencies, plain files, deterministic gates.

## Development setup

- Node.js 20 or newer. No `npm install` is required for the runtime or tests (they use `node:test`).
- Run all checks before a pull request:

```bash
npm test
npm run gate
npm run style
npm run verify
```

## Ground rules

1. **Read first:** [README.md](README.md), [AGENTS.md](AGENTS.md),
   [docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md), [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md) and
   the doc that owns the fact you are changing.
2. **Generalized and neutral:** no personal paths, names, machine details, secrets, vendor model
   pins or third-party skill/repository content in files. The research brief may cite public
   repositories as evidence only.
3. **No third-party skills:** `skills-pack/` contains only original generalized skills listed in
   `bundledSkills` in `layout/repo-layout.manifest.json`. Never copy third-party skill text, code
   or dictionary content.
4. **Writing standard:** new and edited docs, skills and instructions follow
   [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md) (Simplified Technical English). Run
   `npm run style`.
5. **One source of truth:** roster facts live in `profiles/opencode/agents.roster.json`; shipped
   layout entries in `layout/universal.manifest.json`; required repo blueprint files and
   `bundledSkills` in `layout/repo-layout.manifest.json`. Update the owner and any derived
   display/test together.
6. **Tests first for bugs:** add a failing test, then fix. Never skip, weaken or suppress checks.
7. **Templates stay templates:** `{{tokens}}` belong only inside `blueprints/`; generated output
   must have none. A generated repo's own `scripts/gate.mjs` must pass.
8. **Safety:** connect and `repo build` remain dry-run by default and never destroy existing
   files. Changes to write/overwrite logic need tests for conflict, backup and non-empty target
   behavior.
9. **Docs:** update the owning doc and an ADR for cross-cutting decisions. Record command receipts
   in [tasks/NOW.md](tasks/NOW.md).
10. **Privacy:** never attach secrets, private workspace contents or personal data to issues or
    commits.

## Pull requests

- Keep changes focused; one concern per PR.
- Describe the behavior delta, commands run and results, risks and anything not checked.
- By contributing you agree your contributions are licensed under the MIT License.
