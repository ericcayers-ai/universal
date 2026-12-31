# Public release readiness

This repository is prepared for public GitHub release `v1.0.0` under the MIT licence. Future npm
publication, breaking releases and history rewrites remain gated on explicit owner approval.

## Checklist

- [x] Licence: MIT (`Copyright (c) 2026 Universal contributors`).
- [x] Production metadata: `README.md` (theme-aware SVG logo, modernist hero banners,
      flat open-canvas architecture diagram, minimal badges, install prompt), `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`,
      `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `package.json` (`author`, `repository`, `homepage`,
      `bugs`), docs index, CI workflows (`actions/checkout@v7`, `actions/setup-node@v7`), issue/PR
      templates, Dependabot and hardened `.gitignore`/`.gitattributes`/`.editorconfig`.
- [x] Clean public history hygiene: neutral commit authorship (`Universal Contributors <maintainers@universal.local>`);
      zero personal paths, machine names, usernames, vendor model pins, secrets or plaintext private
      project identifiers anywhere in tracked files.
- [x] Hashed banned-ID hygiene gate: `scripts/public-gate.mjs` scans tracked text files (including
      `.svg` and source extensions) against salted SHA-256 digests (`hashProjectId`) instead of
      plaintext names, plus secret-filename and expanded API-key/JWT/URL patterns.
- [x] Curated content: original generalized built-in skills pack (10 skills owned by `bundledSkills`,
      including `repo-builder` and `repo-layout`), Simplified Technical English writing standard and
      style gate (`docs/WRITING-STANDARD.md`, `scripts/doc-style.mjs`), generalized preferences,
      eight generalized subagent roles (all with EOF newlines), generalized fallback plugin,
      generalized playbooks, generalized research, and generalized frontend plan-quality contract
      (`docs/PLAN-QUALITY-CONTRACT.md`, `scripts/plan-gate.mjs`, `tests/plan-gate.test.mjs`).
- [x] Gates: `npm test`, `npm run gate`, `npm run verify`, and `npm pack --dry-run` pass (see
      `tasks/NOW.md` for latest receipts and counts).
- [x] Research: [research/2026-12-24-high-star-agent-repos.md](research/2026-12-24-high-star-agent-repos.md)
      snapshots 10 high-star AI-agent repositories with dated citations.
- [x] Live-workspace isolation and provenance recorded in
      [WORKSPACE-PROVENANCE.md](WORKSPACE-PROVENANCE.md); read-only resync audit available via
      `node scripts/resync-audit.mjs --live <dir>`.
- [x] Independent adversarial review by fresh-context checkers (rounds 1-7 PASS on pre-squash
      base; see [round-7](evidence/2026-12-24-checker-review-round-7.md)).
- [x] Public GitHub release approved by maintainer (`2026-12-26`); see `git log` and `tasks/NOW.md`
      for pushed post-release updates and CI verification runs.

## Deferred / future owner actions

- **npm publication (`universal-agent-workspace@1.0.0`):** deferred until the owner runs
  `npm login` and approves publishing to the npm registry (package name checked available on
  2026-12-26; `npm whoami` returned `ENEEDAUTH`).
