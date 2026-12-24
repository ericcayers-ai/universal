# Tests

Test suites live here in four layers: `unit/` for pure models and validators, `integration/` for
controllers with real adapters or fixtures, `contract/` for external wire/CLI/storage contracts,
and `fixtures/` for deterministic shared data. Keep end-to-end smoke tests in this folder or in the
package they exercise.

Rules: every bug fix starts with a failing test; fixtures are deterministic and committed; never
skip, delete or weaken assertions to get green; network-dependent tests are opt-in and marked.
Add the real test command to `scripts/gate.mjs` and CI once tests exist.
