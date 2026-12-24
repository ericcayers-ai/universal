# Roadmap

| Phase | Outcome | Gate (binary) | Status |
|---|---|---|---|
| 0 | Toolkit release 1.0: layout, skill, blueprint, profile, roster, fallback, playbooks, docs, gates, tests | `npm run verify` and independent review pass | in progress / prepared |
| 1 | Beyond instructions-only harness adapters: add a second full-support profile when a real harness contract is confirmed | adapter connected in a temp config dir with tests + generated gate passing | planned |
| 2 | Optional evaluation runner for generated projects (pin a runner only after owner decision) | scaffolded `promptfoo/` config runs a real eval; evidence receipt recorded | planned |
| 3 | Community growth: issue templates exercised, CONTRIBUTING clarity reviewed after first external PR | first external contribution merged with gates | planned |

## Kill criteria

- A bundled capability would require third-party licensed content or personal data -> do not ship
  it; document the boundary and keep the toolkit additive.
- A safety default would need destructive overwrite to be useful -> redesign, do not relax the
  conflict/backup contract.

## Detail

Current status and open decisions live in [docs/STATUS.md](docs/STATUS.md). Live work and receipts
live in [tasks/NOW.md](tasks/NOW.md). Release gating lives in
[docs/PUBLIC-RELEASE.md](docs/PUBLIC-RELEASE.md).
