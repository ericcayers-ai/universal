# Frontend (optional package)

This folder exists only when the product has a user interface. Keep the frontend a self-contained
package with its own build and test commands, wired into `scripts/gate.mjs` and CI once created.

Rules that apply once UI code lands:

- Follow the visual contract in [../DESIGN.md](../DESIGN.md) and only use assets listed in
  [../ASSETS_MANIFEST.md](../ASSETS_MANIFEST.md).
- Keep pure domain logic out of view components; call controllers/adapters through narrow
  interfaces.
- Verify every interactive surface across default, hover, focus-visible, active, disabled,
  loading, error and empty states, and at 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px widths.
- Run rendered checks (real browser) and accessibility checks before calling UI work done.

Suggested layout: `src/`, `tests/`, `design/` (canonical tokens), `public/`, `scripts/`.
