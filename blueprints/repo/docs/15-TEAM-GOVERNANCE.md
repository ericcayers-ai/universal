# 15: Team governance

**Owner:** roles, cadence, decision rights and change control.

## 1. Roles

| Role | Owns | Decides | Consults |
|---|---|---|---|
| Owner | Goals, budget, approvals | Irreversible choices, releases | Maintainers |
| Maintainer / agent | Implementation, tests, docs | Day-to-day reversible changes | Owner |
| Independent verifier | Fresh-context checks and receipts | Pass/fail on gates | Maintainer |

## 2. Decision rights

- Routine reversible changes: any maintainer with passing gates.
- Schema, public interface, limits, security and spending: ADR plus owner approval.
- Publishing, pushing, merging, deleting history or widening permissions: explicit owner approval in
  the current turn.

## 3. Cadence

| When | Activity | Output |
|---|---|---|
| Every change | Run gate, record receipt | `tasks/NOW.md` row |
| Weekly | Review open findings and risks | `docs/reviews/` note |
| Milestone | Pre-ship review and owner sign-off | `docs/templates/pre-ship-review.md` |

## 4. Working with agents

- One writer per file or worktree; parallel read-only research is encouraged.
- Subagent briefs carry objective, owned paths, constraints and acceptance checks; never paste the
  parent transcript.
- Check agent-reported results against the artifact and command output.
