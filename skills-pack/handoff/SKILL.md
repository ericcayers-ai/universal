---
name: handoff
description: "Write a compact handoff so another agent or session can continue work safely. Use when context is nearly full, when work moves to a new harness or folder, or when ending a long task with open items. Records verified state, decisions, open promises and the exact next step."
---

# Handoff

Move working context from one session to the next without copying the whole conversation. A handoff is a set of pointers and decisions. It is not a transcript.

## When to use

- Context is nearly full or compaction will drop detail that matters.
- Work moves to another harness, folder, branch or owner.
- A long task pauses with open items and a clear next step.
- Work forks to a separate investigation.

Do not write a handoff for a task a short reply can finish.

## What a handoff contains

Keep the file to about 20 to 30 lines. Use these sections in this order.

1. **Objective:** the goal and acceptance criteria in one or two sentences.
2. **Verified state:** what is true now, with the command or artifact that proves it.
3. **Decisions:** choices made and rejected alternatives. Strike through superseded decisions and add the reason.
4. **Open promises:** work promised but not finished. Tag each item with how it was verified.
5. **Blockers and risks:** what failed, what is unknown and what must not be touched.
6. **Next step:** the single next action and its acceptance check.
7. **Pointers:** links to specs, issues, diffs, branches and receipts. Do not paste their content.
8. **Secrets:** never include credentials, tokens or private data. Point to the environment variable name only.

## Write and restore

1. Write the file in the workspace handoff location, such as `HANDOFF.md` or `handoffs/<date>-<slug>.md`.
2. Update the live worklist or state file in the same pass.
3. On restore, read the handoff first. Verify roots and branch once.
4. Sort drift-affected items into verify-first order.
5. Honour the decision history. Do not reopen a settled decision without new evidence.
6. Ask the owner only for decisions the handoff marks as owner-owned.

## Stop

Stop when a fresh session can start the next step without reading the old transcript. Report the handoff path and any item you could not verify.
