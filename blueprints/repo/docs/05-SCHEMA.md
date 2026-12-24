# 05: Schema and data contracts

**Owner:** data model, invariants, state machines, retention and migrations.

## 1. Entities and tables

| Entity | Key fields | Invariants | Retention |
|---|---|---|---|
| [entity] | [fields] | [rules the gate or tests check] | [period] |

## 2. State machines

```text
draft -> validated -> applied -> reconciled
                    \-> rejected
```

## 3. Invariants enforced by integrity checks

- [Invariant: what must always hold, and which script/test proves it.]

## 4. Queries and derived outputs

- [Report or export, source query and owning script.]

## 5. Migration policy

- Migrations are append-only and idempotent. Record each schema change in an ADR and update the
  canonical schema source and generated bindings in the same change.
