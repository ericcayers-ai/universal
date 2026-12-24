# 06: Master plan

**Owner:** phases, work breakdown, dependencies and binary exit gates. Live status lives in
[tasks/NOW.md](../tasks/NOW.md), not here.

## 1. Scope

{{one_liner}}

## 2. Phases

| Phase | Goal | Deliverables | Depends on | Exit gate | Target date |
|---|---|---|---|---|---|
| P0 | Contracts and gate | Specs, tokens, gate, baseline tests | nothing | `node scripts/gate.mjs` passes | {{date}} |
| P1 | [first vertical slice] | [deliverables] | P0 | [binary check] | |
| P2 | [hardening] | [deliverables] | P1 | [binary check] | |

## 3. Task rules

- Every task names owned files, dependencies, the spec it implements and its acceptance check.
- One writer per file or worktree.
- A task is done only when its check ran in the same session and its receipt is in `tasks/NOW.md`.

## 4. Risks and kill criteria

| Risk | Trigger | Response |
|---|---|---|
| | | |
