# Architecture decision records

One dated decision per file. Copy [ADR-000-template.md](ADR-000-template.md) to
`ADR-NNN-short-slug.md` using the next free number. Never edit an accepted ADR to reverse it;
append a superseding ADR and link both ways.

| ADR | Decision |
|---|---|
| [ADR-001](ADR-001-isolated-public-repo.md) | Author the public toolkit in its own directory, isolated from the live workspace |
| [ADR-002](ADR-002-no-bundled-third-party-skills.md) | Bundle no third-party skills; ship only the original generalized repo-layout skill |
| [ADR-003](ADR-003-pure-fallback-planner.md) | Share one pure model-fallback planner across plugin, CLI and tests |
| [ADR-004](ADR-004-generalized-playbooks.md) | Preserve all source handbook knowledge as vendor-neutral playbooks |
| [ADR-005](ADR-005-balanced-self-governance.md) | Balanced self-governance: lightweight default, playbooks only when triggered |
| [ADR-006](ADR-006-safe-by-default-connectors.md) | Dry-run-first, conflict-safe connectors and non-empty-target refusal |
