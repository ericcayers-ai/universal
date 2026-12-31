---
name: change-review
description: "Two-axis review of a diff for standards conformance and spec fidelity. Use after code changes, before a pull request, or when asked to review a branch, a working diff or an implementation against its issue or spec."
---

# Change review

Review a change on two independent axes. Do not blend the axes into one score. Each finding must point to evidence a reader can reach.

## When to use

- Review a diff since a named commit, branch, tag or merge base.
- Check that an implementation matches its issue, spec or acceptance criteria.
- Review work from another session or agent before merge.

## Fix the reference point

1. Confirm the review base: the starting commit, branch or merge base.
2. Confirm the spec: the issue, plan, acceptance criteria or task brief.
3. Confirm the scope: list changed files and read them in context.
4. If the base or spec is ambiguous, name the assumption and continue. Do not ask for facts you can infer.

## Axis 1: standards

Check the change against the repository's own rules first. The repository docs win over a generic style baseline.

- Read `AGENTS.md`, contributing docs and the owning spec.
- Check correctness, security, maintainability and scope.
- Check that tests are real, not weakened, skipped or self-referential.
- Skip issues that a linter, typechecker or formatter already enforces.
- Name the structural remedy. Do not only flag a smell.
- Cite the rule, documented convention or `path:line` for every finding.

## Axis 2: spec

Check the change against the originating request or spec line by line.

- List each acceptance criterion and mark it met, partial or missing.
- Check behavior, edge cases, error states and user-visible output.
- Check that the change does not silently shrink or expand scope.
- Cite the spec line or acceptance criterion for every finding.

## Run the axes in parallel

Use a fresh reviewer for each axis when the harness supports subagents. Each reviewer sees the diff and its own contract. Neither reviewer sees the other's verdict. Report the worst finding per axis and keep the two verdicts separate.

## Evidence rules

- Anchor each finding to the exact revision, `path:line`, quoted code and a reachable trigger.
- Drop hunches, taste-only nits and issues outside the diff unless they break the change.
- State the smallest fix and why the finding matters.
- If the change is clean, say so and name what you ran or inspected.

## Output

Use three severities and order findings from worst to best.

- **Critical:** must fix before merge.
- **Warning:** should fix before merge or record a reason.
- **Suggestion:** optional improvement.

For a pull request body, use three parts. Show the smallest visual that makes the change clear. Give before and after evidence. State the reversibility and blast radius.

## Stop

Stop when both axes are covered and the highest-risk surfaces are reviewed. Quote the commands and checks you ran. Do not edit files.
