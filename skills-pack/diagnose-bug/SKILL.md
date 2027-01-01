---
name: diagnose-bug
description: "Diagnose a bug or performance regression with a disciplined loop: build a failing reproduction first, minimise it, rank hypotheses, instrument one variable at a time, fix the root cause and add a regression test. Use when a bug is reported, a test fails for an unclear reason or a fix did not hold."
---

# Diagnose a bug

Do not edit toward a theory before you can observe the failure. Build a command that goes red on this symptom. Keep the loop small and evidence-driven.

## When to use

- A bug is reported, a test fails or behavior differs from the spec.
- A fix attempt failed or the same failure keeps returning.
- A performance regression needs a measured cause, not a guess.
- A gate fails and the cause is unclear. Check the instrument first.

## Phase 1: reproduce

1. Find the smallest command that fails on the reported symptom.
2. Run it and record the exact command, output and exit code.
3. If the failure is intermittent, raise the reproduction rate before you analyse it.
4. Check the instrument before you blame production code. Check fixtures, line endings, caches and environment limits.
5. If you cannot reproduce the failure, say so. Gather logs or add a probe instead of guessing.
6. Use `evidence-check` when a search, count or probe decides the diagnosis.

## Phase 2: minimise

- Remove inputs, setup steps and layers until the failure no longer changes.
- Keep the reduced case in a form you can rerun.
- Separate the failing symptom from noise in the output.

## Phase 3: hypothesise

- List three to five ranked, falsifiable hypotheses before testing any of them.
- State the observation that would confirm or reject each hypothesis.
- Test one variable at a time. Add temporary probes with unique, searchable tags.
- Remove probes before you finish.

## Phase 4: fix the root cause

1. Find the first place the system went wrong. Fix that place, not the final symptom.
2. Treat guards, retries and clamps as valid only when the triggering state is legitimate.
3. Fix every instance of the same pattern in the change.
4. Add a regression test at a seam that exercises the real call site. Do not test only a mock.
5. If no such seam exists, report the missing seam as a finding.
6. Rerun the original reproduction command and confirm it now passes.

## Phase 5: close

- Run the repository gate or the named test command.
- Report the reproduction before and after, the root cause and the fix.
- State residual risks and any related pattern you did not change.
- Stop when the reproduction passes and the regression test guards it.

## Anti-patterns

- Editing code to match a guess before you observe the failure.
- Adding a retry that hides a state the system should never enter.
- Weakening or skipping a test to get a green run.
- Declaring success from a subagent report or a partial run.
