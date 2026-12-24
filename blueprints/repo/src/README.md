# Source code

Application source. Mirror the module boundaries in [docs/02-TRD.md](../docs/02-TRD.md):

- `{{package_name}}/models/` - pure domain logic, schemas, state transitions
- `{{package_name}}/controllers/` - orchestration, validation, persistence
- `{{package_name}}/infrastructure/` - narrow I/O, network and process adapters
- `{{package_name}}/app.*` - composition root wiring concrete adapters

Dependencies point inward. Add a static import check to `scripts/gate.mjs` as soon as real modules
exist.
