# Public release readiness

This repository is prepared for public GitHub release `v1.0.0` under the MIT licence. Future npm
publication, breaking releases and history rewrites remain gated on explicit owner approval.

## Checklist

- [x] Licence: MIT (`Copyright (c) 2026 Universal contributors`).
- [x] Production metadata: `README.md` (theme-aware SVG logo, Pentagram-scale hero banners,
      flat open-canvas architecture diagram, minimal badges, install prompt), `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`,
      `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `package.json` (`author`, `repository`, `homepage`,
      `bugs`), docs index, CI workflows (`actions/checkout@v7`, `actions/setup-node@v7`), issue/PR
      templates, Dependabot and hardened `.gitignore`/`.gitattributes`/`.editorconfig`.
- [x] Clean squashed public history: single neutral `v1.0.0` commit authored as
      `Universal Contributors <maintainers@universal.local>`; zero personal paths, machine names,
      usernames, vendor model pins, secrets or plaintext private project identifiers anywhere in
      git history.
- [x] Hashed banned-ID hygiene gate: `scripts/public-gate.mjs` checks playbooks, profiles, skills
      and blueprints against salted SHA-256 digests (`hashProjectId`) instead of plaintext names.
- [x] Curated content: original generalized `repo-layout` skill, generalized preferences, eight
      generalized subagent roles (all with EOF newlines), generalized fallback plugin, generalized
      playbooks, generalized research, and generalized frontend plan-quality contract
      (`docs/PLAN-QUALITY-CONTRACT.md`, `scripts/plan-gate.mjs`, `tests/plan-gate.test.mjs`).
- [x] Gates: `npm test` (68/68), `npm run gate`, `npm run verify` (12/12), `cybersafe_scan.py`
      (0 findings across 168 files), and `npm pack --dry-run` (161 files, 181.7 kB packed) pass.
- [x] Research: [research/2026-12-24-high-star-agent-repos.md](research/2026-12-24-high-star-agent-repos.md)
      snapshots 10 high-star AI-agent repositories with dated citations.
- [x] Live-workspace isolation and provenance recorded in
      [WORKSPACE-PROVENANCE.md](WORKSPACE-PROVENANCE.md); read-only resync audit available via
      `node scripts/resync-audit.mjs --live <dir>`.
- [x] Independent adversarial review by fresh-context checkers (rounds 1-7 PASS on pre-squash
      base; see [round-7](evidence/2026-12-24-checker-review-round-7.md)).
- [x] Public GitHub release approved by owner (`2026-12-26`): clean history squash, generalized
      plan-quality contract/gate, Actions v7 bump, README/SVG/gitignore polish, public visibility,
      repository metadata/topics and `v1.0.0` GitHub Release.

## Deferred / future owner actions

- **npm publication (`universal-agent-workspace@1.0.0`):** deferred until the owner runs
  `npm login` and approves publishing to the npm registry (package name checked available on
  2026-12-26; `npm whoami` returned `ENEEDAUTH`).
