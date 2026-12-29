# Workflows reference

## Everyday change loop

1. Read `AGENTS.md`, the owning spec and `tasks/NOW.md`.
2. Write or identify the acceptance check (test, measurement or command) first.
3. Make the smallest change in the owned files; update the owning spec and ADR in the same change
   when a value, interface or cross-cutting decision changes.
4. Run the gate and the real project checks; fix root causes, never weaken checks.
5. Record command, exit code and result in `tasks/NOW.md` or `docs/evidence/`.
6. Commit with a focused message explaining why. Never commit secrets or generated scratch state.

## Multi-stage overhauls

For large re-architecture, harness or product/UX workstreams, use a staged protocol:

- Run isolated sequential stages (one active worker per stage), with prompt slicing: give each
  stage only its own brief, the shared laws/anti-cheating clauses, the references resolved for
  that stage and compact prior artifacts (manifest, red routes, baseline metrics, previous stage
  report). Never paste future stage blocks.
- Maintain a gitignored `.handoff/manifest.json` as the single live source of truth: spec hash,
  baseline commit, pre-existing edits, stack, resolved references per stage, per-item status
  (`pending | in_progress | verified | approved_removed`), gates with exit codes, metrics, open
  findings and blocked items.
- Checkpoint after every stage passing its exit gates. Never start stage N+1 until every exit
  gate for stage N passes with recorded output.
- Micro-batch large scopes (about 15-20 files or 60% of remaining context budget) instead of
  skipping or compressing files.
- No suppressions, no weakened tests, no fake benchmarks, no parallel legacy implementations.

## Scoping and two-tier execution

- Break work into small isolated tasks scoped to one component or surface, sized well under 200k
  tokens. Each task names exact files, symbols, interfaces, tokens or config keys, state shapes,
  copy strings, states, edge cases, tests and commands - no design decision left to the
  implementer.
- Separate the stronger planning tier from the fast implementation tier. Planning is read-only
  (no shell, edits, network or subagents), with a configurable tool-call and length budget suited
  to the model and task (for example, roughly 15-25 tool calls / 2,500-5,000 words for compact
  in-session multi-task plans).
- Implementation executes only from a complete plan and escalates ambiguity back to the planner
  instead of inventing behavior.

## Plan-conformance verification loop

When a plan produced by a planning tier is implemented, a fresh-context verifier audits the real
implementation against the whole plan and the whole governing playbook before work is called done:

1. Read both documents in full and build a checklist of every task, acceptance criterion, contract
   field, stage exit gate and applicable law.
2. Inspect the actual diff; run the repository's real gates, lint, typecheck, tests and scans;
   quote exact commands and exit codes. Do not mutate the tree.
3. Scan for gaps, bugs, stubs, placeholders, suppressions, weakened tests and skipped gates.
4. Return strict `VERDICT: PASS | FAIL` with coverage, `file:line` defects and a remediation packet.
5. On FAIL, the implementer fixes every blocking defect within plan and playbook rules, then a new
   fresh-context verifier re-audits. Loop until PASS. Cap at five remediation cycles per failure
   class, then report Blocked honestly with exact commands; never claim done on partial results.

## Repository hygiene

- One writer per file or worktree; read-only research can run in parallel. On a dirty checkout held
  by another session, work in a clean temporary worktree from the target remote ref, stage explicit
  paths only (never `git add -A`), and clean up the temporary worktree and branch when done.
- Confirm the repository root before sweeping, keep one purpose per shell command (do not chain
  destructive deletes into build/setup commands), and write scratch logs outside repositories whose
  gates scan the tree.
- Reproduce a red gate directly before editing production code (check fixture omissions, line
  endings and parallel-thread stack limits first).
- Keep `.handoff/` and other scratch directories gitignored and clean them up unless retention was
  requested. Change live hot-reloading harness plugins/services only in a quiet window.
- Leave no background servers, watchers, daemons or temporary worktrees running.
- Before publishing, confirm no secrets, personal paths, third-party licensed content or private
  state are tracked; push only with explicit approval.
