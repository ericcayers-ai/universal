# Repository layout blueprint

`universal repo init <dir>` renders [`blueprints/repo/`](../blueprints/repo/) into a new
repository and copies the original generalized skill from
[`skills-pack/repo-layout/`](../skills-pack/repo-layout/SKILL.md) to `skills/repo-layout/`. The
required file and directory list is owned by
[`layout/repo-layout.manifest.json`](../layout/repo-layout.manifest.json).

## What the scaffold contains

- **Root contracts:** `README.md`, `AGENTS.md`, `CLAUDE.md` (adapter), `DESIGN.md`,
  `PRODUCT.md`, `ASSETS_MANIFEST.md`, `ROADMAP.md`, `.editorconfig`, `.gitattributes`,
  `.gitignore`, `.env.example`, `.gitleaksignore`.
- **Documentation system:** numbered specs `docs/00-RULES.md` through `docs/07-DOMAIN-SPEC.md`,
  plus `13-VERIFICATION.md`, `14-OPERATIONS.md`, `15-TEAM-GOVERNANCE.md`, `16-glossary.md`,
  `17-SECURITY-THREAT-MODEL.md`, `SPEC-INDEX.md`, `STATUS.md`, `DOCS-PROTOCOL.md`, and folders
  for architecture, compliance, decisions, evidence, ideation, plans, research, reviews, specs
  and templates.
- **Live state:** `tasks/NOW.md` (populated starter) and `prompts/`, `promptfoo/`, `frontend/`,
  `ops/` (`runner/`, `systemd/`), `src/`, `tests/`, `config/`.
- **Automation:** `.github/workflows/ci.yml`, `.github/workflows/docs.yml`,
  `.github/dependabot.yml`, `.github/ISSUE_TEMPLATE/task.md`,
  `.github/PULL_REQUEST_TEMPLATE.md`, `scripts/gate.mjs` and `scripts/docs_gate.mjs`.

## What the generated gates check immediately

`node scripts/docs_gate.mjs` (offline, deterministic):

- every top-level `docs/NN-*.md` file is indexed in `docs/SPEC-INDEX.md`;
- every local Markdown link resolves;
- no unresolved `{{tokens}}` or personal absolute paths remain;
- core documents exist and `tasks/NOW.md` is populated.

`node scripts/gate.mjs` runs the docs gate, checks required root files, checks the worklist, and
is the place to add the project's real lint, typecheck, test, build and security commands as they
land. CI runs the same commands.

## Original skill

The skill at `skills-pack/repo-layout/SKILL.md` carries the full generalized method with
references for the folder contract, documentation system, verification and workflows. It is also
copied into every workspace created by `universal init` and documented in
[UNIVERSAL-LAYOUT.md](UNIVERSAL-LAYOUT.md).

## Verify a scaffold

```bash
node bin/universal.mjs repo init /tmp/example-project --name "Example Project" --description "Example."
node bin/universal.mjs repo verify /tmp/example-project
cd /tmp/example-project && node scripts/gate.mjs
```

`universal repo verify` checks required blueprint files and directories, unresolved tokens,
personal paths, spec index coverage, local links, CI gate wiring and a populated worklist. The
scaffold test in `tests/repo.test.mjs` runs `repo init`, `repo verify` and the generated
`scripts/gate.mjs` end to end.
