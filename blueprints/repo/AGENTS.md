# Agent rules for {{project_name}}

This file is the canonical instruction set for every agent on every harness. Harness adapters such
as [CLAUDE.md](CLAUDE.md) point here and add no rules. If an adapter and this file disagree, this
file wins.

## Status

Scaffolded on {{date}} by Universal. Replace this status line with the current phase and what is
allowed or forbidden until the next gate.

## What this repository is

{{one_liner}}

## Read order

1. [docs/SPEC-INDEX.md](docs/SPEC-INDEX.md) - which document owns which value.
2. [docs/STATUS.md](docs/STATUS.md) - fixed, safety, provisional and open decisions.
3. [docs/DOCS-PROTOCOL.md](docs/DOCS-PROTOCOL.md) - how to write and change documents.
4. [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md) - Simplified Technical English rules for docs.
5. [docs/00-RULES.md](docs/00-RULES.md) - external constraints everything else obeys.
6. [docs/01-PRD.md](docs/01-PRD.md) - what the product must do.
7. [docs/06-MASTER-PLAN.md](docs/06-MASTER-PLAN.md) - phases, dates and gates.
8. [tasks/NOW.md](tasks/NOW.md) - live task state and next actions.
9. [docs/decisions/ADR-000-template.md](docs/decisions/ADR-000-template.md) - how decisions are recorded.

## Where the truth lives

| Question | Owner |
|---|---|
| A limit, cap, date or value | `docs/SPEC-INDEX.md`, then the owning numbered spec |
| What to do next | `tasks/NOW.md` |
| Why a choice was made | `docs/decisions/ADR-*.md` |
| External evidence | `docs/research/` |
| Commands and observed results | `docs/evidence/` |
| Whether mechanical checks pass | `node scripts/gate.mjs` |

## Invariants

Replace these prompts with real, testable invariants before application code lands.

**Safety, non-negotiable:**

- [The protected action cannot be reached by the model or untrusted input.]
- [One writer to shared state; other surfaces are read-only or reconcile through the writer.]
- [No secret in a file, log, prompt, response, database dump or payload.]
- [No release before the gate passes and a dated owner approval is recorded.]

**Current design, changeable by an ADR:**

- [The pattern, boundary or process rule that decides most reviews.]

## Current state

[Date the snapshot. List what is approved, what is proposal, which other sessions are active and the
next gate.]

## Commands

```bash
node scripts/gate.mjs
node scripts/docs_gate.mjs
```

Add the real lint, typecheck, test, build and security commands here as they exist. Do not list a
command that has not been run.

## Working across harnesses

- The repository is the contract, not the harness.
- One writer per file. Parallel work uses a branch or worktree.
- Check for another active session before writing shared files.
- Shared state lives in this file, the spec index, the worklist, ADRs and the gate.
- No harness-specific hidden state.
- Goal, token-budget and tool-routing rules follow your installed harness profile (for example
  the profile supplied by Universal); do not duplicate them here.

## Editing rules

- Locate the repository root and confirm exact paths before reading or searching; batch independent
  reads and avoid re-reading unchanged files.
- One writer per file; announce scope before editing a shared spec. On a checkout with unrelated
  dirty edits from another session, use a clean temporary worktree branched from the target remote
  ref, stage explicit paths only (never `git add -A`), and remove the temporary worktree when done.
- Keep one purpose per shell command (never chain destructive deletes into setup/build calls) and
  write scratch scripts and captured logs outside the repository so tree-scanning gates stay clean.
- Reproduce a red gate directly before changing production code (check fixture omissions, line
  endings and parallel-test stack limits first).
- Follow [docs/DOCS-PROTOCOL.md](docs/DOCS-PROTOCOL.md) and [docs/WRITING-STANDARD.md](docs/WRITING-STANDARD.md).
  Write new and edited docs in short, active sentences. Use one term per concept.
- Use `skills/repo-builder/SKILL.md` to audit or repair this layout. Use the other skills in `skills/` as task triggers.
- Never renumber documents, rules or ADRs. Append and supersede.
- Never hand-edit generated files; regenerate and run the staleness check.
- A change to a limit, model, schema or public interface needs an ADR and a version note.
- Cite `path:line` or command output for every factual claim.
- Label unverified and blocked items explicitly.

## Definition of done

1. `node scripts/gate.mjs` passes.
2. Security scan is clean or its absence is recorded with a reason.
3. `tasks/NOW.md` records the command, result and date.
4. Owning spec, ADR and spec index are updated in the same change.

## Do not

- Push, publish, spend, delete history or widen permissions without explicit approval.
- Trust a subagent report without checking the artifact on disk.
- Claim done without a gate run in the same session.
- Add a dependency, skill, plugin or external tool server without recording its source, licence and
  reason for inclusion.
- Rewrite an ADR, renumber a document or edit a generated file by hand.
- Put a secret or a personal path in any file.
