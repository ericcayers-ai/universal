# Agent rules for the Universal repository

Canonical instructions for agents working on this repository. Harness adapters such as
[CLAUDE.md](CLAUDE.md) defer here and add no rules. Project-specific instructions win for the
project being edited.

## What this repository is

`universal` is a public, zero-dependency Node toolkit for AI-agent workspaces and repositories:
harness detection and safe connection, a curated portable workspace layout, an original built-in
skills pack with an add-only repo builder and full repo blueprint, a portable OpenCode profile with
eight subagent roles and an exposed canonical roster, a pure model-fallback planner/plugin,
Simplified Technical English writing rules and generalized playbooks.

## Read order

1. [README.md](README.md) - what the toolkit is and how to run it.
2. [docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md) - when lightweight rules apply vs when a
   heavy playbook is warranted.
3. [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md) - how to write docs, skills and instructions.
4. [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md) - which document owns which fact.
5. [docs/STATUS.md](docs/STATUS.md) - fixed, safety, provisional and open decisions.
6. [docs/VERIFICATION.md](docs/VERIFICATION.md) - gate commands and what proves a change.
7. [tasks/NOW.md](tasks/NOW.md) - live worklist and receipts.

## Non-negotiables

- **Public and neutral.** No personal names, machine paths, secrets, tokens, vendor model pins or
  third-party skill/repository content in tracked files. Everything shipped is generalized and
  licence-clean (MIT). The research brief may cite public repositories as evidence only.
- **No bundled third-party skills.** `skills-pack/` contains only original generalized skills
  listed in `bundledSkills` in `layout/repo-layout.manifest.json` (see ADR-007). Third-party skill
  text, code and dictionaries never ship.
- **Writing standard.** New and edited docs, skills and instructions follow
  [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md) (Simplified Technical English). Run
  `npm run style`.
- **Templates stay templates.** `blueprints/` files may contain `{{tokens}}`; generated output
  from `universal init` and `universal repo init` must never leave unresolved tokens, personal
  paths or broken links.
- **One source of truth per fact.** Roster facts live in
  `profiles/opencode/agents.roster.json`; layout entries in `layout/universal.manifest.json`; the
  repo blueprint list in `layout/repo-layout.manifest.json`. Derived docs, CLI output and tests
  read from these owners instead of drifting copies.
- **Safe by default.** Harness connect is dry-run unless `--apply`; existing files are never
  destroyed (conflicts are reported; `--force` only replaces regular files with a backup). No
  command pushes, publishes or deletes user data.
- **Generalized preferences.** `profiles/opencode/` preserves the portable operating preferences
  and all eight subagent roles without personal paths, vendor pins or third-party references.
- **Read-only subagents.** `architect`, `checker`, `code-reviewer`, `evidence-auditor`,
  `frontend-planner`, `oracle` and `researcher` never edit files. `checker` may run the
  repository's real read-only gates and tests in verification-loop and plan-conformance mode,
  quoting exact commands and exit codes without mutating the tree. Other read-only roles stick to
  read-only inspection; `frontend-planner`, `oracle`, `researcher` and `evidence-auditor` have
  shell denied (web allowed only for the two research roles).

## Balanced self-governance

This repository can be governed by its own playbooks when a change needs them, but it does not
run a staged ceremony for every edit. Ordinary changes follow the rules in this file plus
[EXECUTION-PROTOCOL.md](playbooks/EXECUTION-PROTOCOL.md) section 6 (anti-cheating). Use the heavy
playbooks only when their trigger in [docs/SELF-GOVERNANCE.md](docs/SELF-GOVERNANCE.md) matches.
Never read or edit the owner's separate live workspace as part of a change here; it is another
session's state (see [docs/WORKSPACE-PROVENANCE.md](docs/WORKSPACE-PROVENANCE.md)).

## Editing rules

- Reproduce a bug with a failing test or command before fixing it. Never weaken or skip a test to
  get green; no lint/type/boundary suppressions.
- After any change run `npm test`, `npm run gate`, `npm run style` and `npm run verify`; quote the
  commands and results in `tasks/NOW.md`.
- Update the owning doc and, for cross-cutting or hard-to-reverse choices, add an ADR under
  `docs/decisions/`.
- Keep generated files in sync with their manifest owner; never hand-edit generated output.
- One writer per file; parallel work uses disjoint files.

## Do not

- Push, publish to npm, open releases, rewrite shared history or change repository visibility
  without explicit owner approval in the current turn.
- Add npm runtime dependencies, vendored third-party code or third-party skills without a recorded
  licence and owner decision.
- Put secrets, personal paths, private workspace state or session transcripts in the repo.
- Claim a gate passed without the command output from the same session.
