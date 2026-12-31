# {{project_name}}

{{one_liner}}

**Status:** scaffolded on {{date}} by Universal. Replace this line with the current phase and what is allowed or blocked until the next gate.

## What this repository is

[One paragraph: the product, its users, and the one constraint that shapes the architecture.]

## Start here

| Need | Read |
|---|---|
| How to set up and verify | [README.md](README.md) sections below |
| Agent rules and read order | [AGENTS.md](AGENTS.md) |
| Which document owns which fact | [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md) |
| What is fixed vs provisional | [docs/STATUS.md](docs/STATUS.md) |
| How to write docs | [docs/DOCS-PROTOCOL.md](docs/DOCS-PROTOCOL.md) and [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md) |
| Product requirements | [docs/01-PRD.md](docs/01-PRD.md) |
| Work breakdown and phases | [docs/06-MASTER-PLAN.md](docs/06-MASTER-PLAN.md) |
| Live task state | [tasks/NOW.md](tasks/NOW.md) |
| Design contract | [DESIGN.md](DESIGN.md) |
| Approved external assets | [ASSETS_MANIFEST.md](ASSETS_MANIFEST.md) |

## Quick start

```bash
# 1. Run the repository gate (documentation and scaffold checks work immediately)
node scripts/gate.mjs

# 2. Replace the placeholders in AGENTS.md, docs/01-PRD.md and docs/02-TRD.md
# 3. Add your test/typecheck/build commands to scripts/gate.mjs and .github/workflows/ci.yml
```

## Layout

- `src/` - application code, mirroring the architecture in [docs/02-TRD.md](docs/02-TRD.md)
- `tests/` - unit, integration, contract, fixtures and test helpers
- `scripts/` - runnable gates and maintenance scripts
- `docs/` - numbered specs, decisions, evidence, research, plans, reviews and templates
- `prompts/` and `promptfoo/` - versioned prompt assets and evaluation fixtures when the project calls models
- `frontend/` - optional user interface package
- `ops/` - optional deployment, runner and service definitions
- `config/` - canonical example configuration
- `tasks/` - live worklist

## Verify

```bash
node scripts/gate.mjs
node scripts/docs_gate.mjs
```

The documentation gate is deterministic and offline. Extend `scripts/gate.mjs` with the project's real
lint, typecheck, test and security commands before adding application code.

## License

[Add a LICENSE file and state the licence here before publishing.]
