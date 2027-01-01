---
name: verify-change
description: "Prove a change works with real commands and receipts before claiming done. Use after implementation or before commit, push, release or answering whether it works. Runs the repository gate, separates verified from inferred and blocked, and stops when the named gate passes."
---

# Verify a change

A claim of done needs evidence from this session. Run the real command, read the output and the exit code, then report. A subagent report, a language server state or a memory of an earlier run is not proof.

## When to use

- Before you claim a change works, passes or is complete.
- Before a commit, push, release or handoff.
- After a fix, a refactor, a dependency change or a config change.
- When a red gate needs triage.

## Evidence hierarchy

Trust evidence in this order, from strongest to weakest:

1. A live reproduction or run of the real artifact with recorded output.
2. A traced argument from code with exact `path:line` citations.
3. A citation from a primary source such as official docs or a spec.
4. An assertion from memory or a summary.

Treat level 4 as unverified. Never present it as proof. Use the `evidence-check` skill when a claim rests on a count, absence or single probe.

## Verification loop

1. Name the proof. State the exact command or observation that settles the claim.
2. Reproduce the baseline. If you fixed a bug, confirm the check fails before the fix when possible.
3. Run the check fresh and in full. Include the exit code and the output that matters.
4. Check the real surfaces: tests, typecheck, lint, boundary checks, docs gate and security scan as applicable.
5. Reproduce a red gate directly before changing production code. Check fixtures, line endings, caches and environment limits first.
6. If a check cannot run, record it as Blocked with the reason and the exact local command.
7. If the gate fails, fix the root cause. Never weaken, skip or suppress a check.

## Receipts

- Record the command, exit code and observed result in `tasks/NOW.md` or `docs/evidence/`.
- Separate Verified, Inferred and Blocked in the report.
- List failed or skipped attempts separately from passes.
- Quote counts from the command output, not from memory.
- For a regression test, confirm it fails without the fix and passes with it.

## Report shape

Use four parts in this order:

1. Result: what works or does not work.
2. Proof: the commands, exit codes and key output.
3. Owner decision: one choice if one is needed.
4. Not checked: what remains unverified and how to check it.

## Stop

Stop when the named gate passes and the receipt is recorded. Do not run extra victory laps without new evidence. Do not claim a pass you did not observe in this session.
