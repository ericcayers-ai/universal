# Live worklist

Single source of truth for what is happening now and what comes next. Replace this starter
today with the real first tasks, then update it after every verification run.

## Now

| Task | Owner | Files | Status | Next check |
|---|---|---|---|---|
| Replace scaffold placeholders in `AGENTS.md`, `PRODUCT.md`, `docs/01-PRD.md` and `docs/02-TRD.md` | maintainer | root docs | in progress | `node scripts/gate.mjs` |
| Define the first vertical slice and its failing test | maintainer | `src/`, `tests/` | pending | failing test committed |

## Receipts

| Date | Command | Exit | Result | Notes |
|---|---|---|---|---|
| initial | `node scripts/gate.mjs` | 0 | PASS | Scaffold gate before application code |

## Next actions

1. Write the first failing test for the highest-priority requirement in `docs/01-PRD.md`.
2. Add the real lint, typecheck, test and security commands to `scripts/gate.mjs` and CI.

## Blocked

- None.
