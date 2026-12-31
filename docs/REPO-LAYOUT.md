# Repository layout blueprint

`universal repo init <dir>` renders [`blueprints/repo/`](../blueprints/repo/) into a new empty
repository. `universal repo audit <dir>` and `universal repo build <dir>` handle existing and
partial repositories. Both `init` and `build` copy the original bundled skills from
[`skills-pack/`](../skills-pack/) to `skills/<id>/`. The required file list and the `bundledSkills`
list are owned by [`layout/repo-layout.manifest.json`](../layout/repo-layout.manifest.json).

## Create or repair

| Target state | Command | Writes |
|---|---|---|
| New or empty folder | `universal repo init <dir> --name "<name>"` | Full blueprint and all bundled skills |
| New or empty folder, dry-run first | `universal repo build <dir> --name "<name>" --apply` | Same as init, with a reviewable plan |
| Existing or partial repo | `universal repo build <dir>` then `--apply` | Missing files, directories and skill files only |
| Any repo, audit only | `universal repo audit <dir>` | Nothing |
| Any repo, strict check | `universal repo verify <dir>` | Nothing |

`repo build` is dry-run by default. It classifies the target as `empty`, `existing`, `partial`,
`noncompliant` or `compliant`. `mode` is `create`, `repair` or `noop`. It never overwrites, deletes
or renames existing files. Name, description and owner come from flags first, then `package.json`,
then the README title, then the folder name. See
[ADR-008](decisions/ADR-008-additive-repo-builder.md).

## What the scaffold contains

- **Root contracts:** `README.md`, `AGENTS.md`, `CLAUDE.md` (adapter), `DESIGN.md`, `PRODUCT.md`,
  `ASSETS_MANIFEST.md`, `ROADMAP.md`, `.editorconfig`, `.gitattributes`, `.gitignore`,
  `.env.example`, `.gitleaksignore`.
- **Documentation system:** numbered specs `docs/00-RULES.md` through `docs/07-DOMAIN-SPEC.md`
  plus `13-VERIFICATION.md`, `14-OPERATIONS.md`, `15-TEAM-GOVERNANCE.md`, `16-glossary.md`,
  `17-SECURITY-THREAT-MODEL.md`, `SPEC-INDEX.md`, `STATUS.md`, `DOCS-PROTOCOL.md`,
  `WRITING-STANDARD.md`, and folders for architecture, compliance, decisions, evidence, ideation,
  plans, research, reviews, specs and templates.
- **Live state:** `tasks/NOW.md` and starter folders `prompts/`, `promptfoo/`, `frontend/`, `ops/`
  (`runner/`, `systemd/`), `src/`, `tests/`, `config/`.
- **Automation:** CI workflows, Dependabot, issue and PR templates, `scripts/gate.mjs` and
  `scripts/docs_gate.mjs`.
- **Skills:** every skill in `bundledSkills` copied to `skills/<id>/`. Start with
  `skills/repo-builder/SKILL.md` and `skills/agent-docs/SKILL.md`.

## Built-in skills

[SKILLS-PACK.md](SKILLS-PACK.md) owns the catalog. `skills-pack/repo-builder/` is the action skill
for this layout. `skills-pack/repo-layout/` owns the folder contract and document ownership rules.
`skills-pack/agent-docs/` carries the Simplified Technical English reference.

## What the generated gates check immediately

`node scripts/docs_gate.mjs` (offline, deterministic):

- every top-level `docs/NN-*.md` file is indexed in `docs/SPEC-INDEX.md`;
- every local Markdown link resolves;
- no unresolved `{{tokens}}` or personal absolute paths remain;
- core documents exist, including `docs/WRITING-STANDARD.md`.

`node scripts/gate.mjs` runs the docs gate, checks required root files and a populated worklist.
Add the project's real lint, typecheck, test and build commands as they land. CI runs the same
commands.

## Writing standard

New and edited docs follow [WRITING-STANDARD.md](WRITING-STANDARD.md) (Simplified Technical
English). A generated repo receives its own `docs/WRITING-STANDARD.md`. Run `universal style
<paths>` on generated docs when a Universal checkout is available.

## Verify a scaffold

```bash
node bin/universal.mjs repo init /tmp/example-project --name "Example Project" --description "Example."
node bin/universal.mjs repo verify /tmp/example-project
cd /tmp/example-project && node scripts/gate.mjs

# Existing or partial repository
node bin/universal.mjs repo audit /tmp/existing
node bin/universal.mjs repo build /tmp/existing --apply
```

`universal repo verify` checks required blueprint files and directories, bundled skills, unresolved
tokens, personal paths, spec index coverage, local links, CI gate wiring and a populated worklist.
The scaffold test in `tests/repo.test.mjs` runs `repo init`, `repo verify` and the generated
`scripts/gate.mjs` end to end. `tests/repo.test.mjs` and `tests/cli.test.mjs` also cover `repo
audit`, dry-run planning, additive repair and idempotence.
