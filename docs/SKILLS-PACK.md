# Built-in skills pack

This document owns the catalog of original skills bundled under `skills-pack/`. The machine-readable owner of the bundled list is `bundledSkills` in [repo-layout.manifest.json](../layout/repo-layout.manifest.json).

## What ships

Universal bundles original, generalized skills. Every skill is plain Markdown with a `SKILL.md` entry point and optional reference files. Any harness that reads `SKILL.md` files can use them. No third-party skill text is copied.

| Skill | Use when | Output |
|---|---|---|
| [repo-builder](../skills-pack/repo-builder/SKILL.md) | A new empty folder or an existing repo needs the full layout | Add-only build plan, applied layout files and verified gates |
| [repo-layout](../skills-pack/repo-layout/SKILL.md) | You need the folder contract, document ownership or maintenance workflow | Layout rules and reference checks |
| [plan-interview](../skills-pack/plan-interview/SKILL.md) | The ask is vague, costly or spans sessions | Settled decisions, glossary terms and ADRs |
| [diagnose-bug](../skills-pack/diagnose-bug/SKILL.md) | A bug, failing test or regression has an unclear cause | Reproduction, root-cause fix and regression test |
| [evidence-check](../skills-pack/evidence-check/SKILL.md) | A search is empty, counts disagree or a probe contradicts notes | Verified claim with independent checks and blind spots |
| [test-first](../skills-pack/test-first/SKILL.md) | You implement a feature or fix behavior at a testable seam | Failing tests first, minimal code and gate proof |
| [verify-change](../skills-pack/verify-change/SKILL.md) | Before any claim of done, commit, push or release | Commands, exit codes and a receipt plus verified state |
| [change-review](../skills-pack/change-review/SKILL.md) | A diff needs review for standards and spec fidelity | Separate axis verdicts with anchored findings |
| [codebase-design](../skills-pack/codebase-design/SKILL.md) | A refactor or architecture change needs boundaries and types | Deep-module design, deletion-test scores and trade-offs |
| [agent-docs](../skills-pack/agent-docs/SKILL.md) | You write docs, skills, instructions or pull requests | Mode-correct docs that follow Simplified Technical English |
| [handoff](../skills-pack/handoff/SKILL.md) | Context is full or work moves to another session | Compact handoff with verified state and next step |

## Where the skills go

- `universal init <workspace>` copies every bundled skill to `<workspace>/skills/<id>/`.
- `universal repo init <dir>` copies every bundled skill to `<repo>/skills/<id>/`.
- `universal repo build <dir> --apply` adds missing bundled skills without overwriting existing files.
- The repository itself keeps the source under `skills-pack/<id>/`.

## Invoke a skill

Give the skill id to your harness skill loader. If your harness has no skill loader, read the `SKILL.md` file and follow its steps. Keep one primary skill per stage. Read reference files only when the skill points to them.

Example:

```text
Use repo-builder on ./my-existing-repo. Audit first, then run the add-only build and verify.
```

## Provenance

The skills are original generalized work authored for this repository. Their techniques come from a read-only survey of public skill collections, public engineering guidance and the ASD-STE100 writing rules. The survey records citations and licences in `docs/research/`. No wording, code or dictionary content is copied from those sources.

## Add or change a skill

1. Add `skills-pack/<id>/SKILL.md` with `name` and `description` frontmatter. The `name` must equal the directory name.
2. Put trigger conditions in `description`. Put workflow and stop conditions in the body.
3. Move deep detail to `references/` and link it from the body.
4. Follow [WRITING-STANDARD.md](WRITING-STANDARD.md). Run `npm run style`.
5. Add the id to `bundledSkills` in `layout/repo-layout.manifest.json`. Keep the list sorted.
6. Update this table, the public gate expectations and the tests.
7. Run `npm test`, `npm run gate`, `npm run style` and `npm run verify`.

## Safety rules

- The build and copy operations never overwrite existing files.
- Skills must not contain secrets, personal paths, vendor model pins or third-party skill names.
- A skill that writes files states its dry-run mode and its stop condition.
- A skill that verifies work quotes real commands and exit codes.
