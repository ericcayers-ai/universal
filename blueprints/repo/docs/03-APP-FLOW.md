# 03: Application flow

**Owner:** surfaces, journeys, state transitions and failure/recovery flows.

## 1. Surfaces

| Surface | Entry point | Primary job |
|---|---|---|
| [Screen or CLI command] | [path or command] | [one job] |

## 2. Happy path

1. [User or system starts a journey.]
2. [Controller validates input and invokes a model/operation.]
3. [Success state and next action.]

## 3. Operator and failure journeys

### A. First run

- Defaults, empty state and first action.

### B. Recovery after failure

- Timeout or dependency failure: inline error, retry/undo path and preserved work.

### C. Destructive action

- Confirmation, authorization and audit receipt.

## 4. States

Every async surface covers blank/empty, loading, partial, imperfect data, interactive, success,
error recovery and disabled/offline behavior.
