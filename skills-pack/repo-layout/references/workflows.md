# Workflows reference

## Everyday change loop

1. Read `AGENTS.md`, the owning spec and `tasks/NOW.md`.
2. Identify or write the acceptance check first. Use a test, measurement or command.
3. Make the smallest change in the owned files.
4. Update the owning spec and ADR in the same change when a value or contract changes.
5. Run the gate and the real project checks. Fix root causes and never weaken checks.
6. Record command, exit code and result in `tasks/NOW.md` or `docs/evidence/`.
7. Commit with a focused message that explains why. Never commit secrets or scratch state.

## Multi-stage overhauls

Use a staged protocol for large architecture, harness, product or UX work.

- Run isolated stages in sequence with one active worker per stage.
- Slice the prompt: give a stage only its own brief and shared laws.
- Include only the references resolved for that stage and compact prior artifacts.
- Never paste future stage blocks or the raw setup catalog.
- Keep a gitignored `.handoff/manifest.json` as the single live source of truth.
- Record the spec hash, baseline commit, stack, resolved references and per-item status.
- Record gates with exit codes, metrics, open findings and blocked items.
- Checkpoint after every stage passes its exit gates.
- Never start stage N+1 until every exit gate for stage N passes with recorded output.
- Micro-batch large scopes at about 15 to 20 files or 60% of the context budget.
- Never skip or compress files to fit a turn.
- No suppressions, no weakened tests, no fake benchmarks and no parallel legacy code.

## Scoping and two-tier execution

- Break work into small tasks scoped to one component or surface.
- Size each task well under 200k tokens, including deliberation.
- Name exact files, symbols, interfaces, tokens, states, edge cases, tests and commands.
- Leave no design or verification decision to the implementer.
- Separate the stronger planning tier from the fast implementation tier.
- Keep planning read-only: no shell, edits, network or subagents.
- Give planning a bounded tool-call and length budget suited to the task.
- Use roughly 15 to 25 tool calls and 2,500 to 5,000 words for compact plans.
- Implementation executes only from a complete plan.
- Escalate ambiguity back to the planner instead of inventing behavior.

## Plan-conformance verification loop

When a planning tier produces a plan, a fresh verifier audits the implementation before work is done.

1. Read the whole plan and the whole governing playbook.
2. Build a checklist of every task, acceptance criterion, contract field and exit gate.
3. Inspect the real diff and run the repository's real gates and tests.
4. Quote exact commands and exit codes. Do not mutate the tree.
5. Scan for gaps, bugs, stubs, placeholders, suppressions and skipped gates.
6. Return strict `VERDICT: PASS | FAIL` with coverage and `file:line` defects.
7. Include a remediation packet for every blocking defect.
8. On FAIL, the implementer fixes every blocking defect within plan rules.
9. A new fresh verifier re-audits the whole plan. Loop until PASS.
10. Cap at five remediation cycles per failure class.
11. Report Blocked with exact commands after the cap. Never claim done on a partial result.

## Repository hygiene

- One writer per file or worktree. Read-only research can run in parallel.
- On a dirty checkout held by another session, use a clean worktree from the target remote ref.
- Stage explicit paths only. Never use `git add -A`.
- Remove the temporary worktree and branch when done.
- Confirm the repository root before you sweep.
- Keep one purpose per shell command. Never chain destructive deletes into setup or build calls.
- Write scratch logs outside repositories whose gates scan the tree.
- Reproduce a red gate directly before editing production code.
- Check fixture omissions, line endings and parallel-thread stack limits first.
- Keep `.handoff/` and other scratch directories gitignored and clean unless retention is requested.
- Change live hot-reloading harness plugins or services only in a quiet window.
- Leave no background servers, watchers, daemons or temporary worktrees running.
- Before publishing, confirm that no secrets, personal paths or private state are tracked.
- Push only with explicit approval.

## Writing and decisions

- Follow Simplified Technical English for new and edited docs. See `docs/WRITING-STANDARD.md`.
- Record durable decisions in ADRs and terms in the glossary as they settle.
- Keep a compact handoff with verified state, decisions, open promises and the next step.
- Turn repeated corrections into a type, lint rule, test or gate.
