# 13: Testing and verification

**Owner:** test pyramid, drills, verification matrix and the gate definition.

## 1. Test pyramid

| Layer | Covers | Location | Command |
|---|---|---|---|
| Unit | Pure models, parsers, validators | `tests/unit/` | [add command] |
| Integration | Controllers with real adapters or fixtures | `tests/integration/` | [add command] |
| Contract | External wire/CLI/storage contracts | `tests/contract/` | [add command] |
| End-to-end | Core user journeys on the built artifact | `tests/` | [add command] |

## 2. Test rules

- Every bug fix starts with a failing test that reproduces it.
- Fixtures are deterministic, named and committed.
- Never skip, delete, weaken or suppress a failing test to get green.
- Network-dependent tests are isolated and marked; offline gates must not require the internet.

## 3. Verification matrix

| Requirement | Test / check | Expected | Artifact |
|---|---|---|---|
| P0-1 | [test path] | pass | [receipt] |
| N1 | [measurement] | threshold met | [artifact] |

## 4. Drills

- [Failure drill: inject the failure, observe recovery, record receipt.]

## 5. Gate definition

`node scripts/gate.mjs` must run the documentation gate, project lint/typecheck/tests and security
checks and print one verdict line per check. It exits non-zero on the first failure. The same
command runs locally and in CI.
