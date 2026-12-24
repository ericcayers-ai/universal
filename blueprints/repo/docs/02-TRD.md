# 02: Technical requirements document

**Owner:** stack, module boundaries, processes, interfaces and dependencies.

## 1. Architecture in one picture

```mermaid
flowchart LR
  UI["Interface layer"] --> APP["Application / controllers"]
  APP --> DOMAIN["Pure domain models"]
  APP --> PORTS["Adapter interfaces"]
  PORTS --> INFRA["Infrastructure adapters"]
  INFRA --> EXT["Files, network, services, hardware"]
```

## 2. Working stack

| Area | Choice | Why | Recorded in |
|---|---|---|---|
| Language/runtime | [choice] | [reason] | ADR-NNN |
| Storage | [choice] | [reason] | ADR-NNN |
| Interface | [choice] | [reason] | ADR-NNN |
| Tests and gates | [choice] | [reason] | ADR-NNN |

## 3. Processes

- [Runtime process, background jobs, scheduled jobs and their ownership.]

## 4. Module map

| Layer | Path | Owns | Must not import |
|---|---|---|---|
| Domain models | `src/{{package_name}}/models/` | Pure rules, state, schemas | UI, I/O, HTTP, subprocess |
| Controllers | `src/{{package_name}}/controllers/` | Orchestration, validation, persistence | UI markup, domain math |
| Adapters | `src/{{package_name}}/infrastructure/` | Narrow I/O interfaces and implementations | Controllers, views |
| Composition root | `src/{{package_name}}/app.*` | Wiring | Domain logic, UI markup |

## 5. Key interfaces

- [Public API, CLI, storage or event contract with owning file.]

## 6. Boundaries and dependency rule

Dependencies point inward: interfaces -> controllers -> models, controllers -> adapter interfaces <-
adapters, composition root -> all. Enforce with a static import check in `scripts/gate.mjs`.
