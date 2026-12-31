---
name: test-first
description: "Build or fix behavior in vertical slices with a failing test first. Use when implementing a feature, fixing a bug with a reproducible seam, or asked to follow test-driven development. Agrees test seams first, uses independent expected values, and tests public behavior rather than internals."
---

# Test first

Write a test that fails for the right reason before you change production code. Keep each loop small. One failing test, then the smallest passing change.

## When to use

- Implement a feature or change behavior at a public interface.
- Fix a bug when a cheap test seam exists.
- Add regression coverage for a reported failure.
- A task has clear acceptance criteria and a runnable test command.

Skip this skill for pure formatting, generated files or a change with no executable check. In that case, name the closest real check and use it.

## Step 1: agree the seams

1. Find this repository's real test command, setup and conventions. Do not assume a runner.
2. Name the public interface or behavior seam for the change.
3. Confirm the seam covers the requirement and not a private helper.
4. For a new behavior, list the cases: normal, boundary, empty and error.
5. Get the seam and case list settled before you write tests. Use `plan-interview` when a decision is open.

## Step 2: loop in vertical slices

For each slice, do the following steps in order.

1. Write one test for the next behavior. Use the expected value from an independent source.
2. Run it and confirm it fails for the intended reason. A syntax error is not a valid failure.
3. Write the smallest production change that makes the test pass.
4. Run the single test, then the full suite.
5. Review the diff before the next slice. Remove code the tests do not require.

## Rules for good tests

- Test observable behavior at the public interface. Renaming internals must not break tests.
- Derive expected values from the spec, a hand calculation or a reference implementation.
- Put mocks only at external boundaries: network, clock, file system and third-party services.
- Do not mock the module under test or its internal collaborators.
- Keep each test independent. Do not depend on order or shared mutable state.
- Make failures readable. Assert the behavior, not a snapshot of internal calls.
- Add a regression test at a real call-site seam for a bug. Report a missing seam as a finding.
- Never skip, weaken or delete a test to get a green run.

## Pragmatic fallback

A brittle, slow or mock-heavy test can be worse than no test. Prefer the closest executable check. Examples are a script assertion, a type-level test or a live reproduction command. Say clearly what is not covered by an automated test.

## Stop

Stop when the target tests, the full suite and the repository gate pass. Report the seam, the tests added, the commands run and the residual gaps.
