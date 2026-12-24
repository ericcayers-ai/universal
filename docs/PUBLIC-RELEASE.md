# Public release readiness

This repository is prepared for public release under the MIT licence. **Pushing, creating a remote
or publishing to npm remains gated on explicit owner approval.**

## Checklist

- [x] Licence: MIT (`Copyright (c) 2026 Universal contributors`).
- [x] Production metadata: README, LICENSE, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, CHANGELOG,
      docs index, CI workflow, issue/PR templates, dependabot, CODEOWNERS-free neutral setup.
- [x] Clean public history (no private workspace, no secrets, no generated caches).
- [x] Neutral identities only: commits authored as `Universal Contributors` with a neutral email;
      no personal paths, machine names, usernames or vendor model pins in tracked files.
- [x] Curated content: original generalized repo-layout skill, generalized preferences, eight
      generalized subagent roles, generalized fallback plugin, generalized playbooks, generalized
      research; third-party skills and licence-encumbered material excluded.
- [x] Gates: `npm test`, `npm run gate`, `npm run verify` pass; public gate fails on planted
      defects (tests cover this).
- [x] Research: [research/2026-12-24-high-star-agent-repos.md](research/2026-12-24-high-star-agent-repos.md)
      snapshots 10 high-star AI-agent repositories with dated citations and records how the
      findings shaped positioning, layout and CLI design.
- [x] Live-workspace isolation and provenance recorded in
      [WORKSPACE-PROVENANCE.md](WORKSPACE-PROVENANCE.md); resync audit available via
      `node scripts/resync-audit.mjs --live <dir>`.
- [ ] Independent adversarial review by a fresh-context checker: pending on this release-candidate
      commit; the verdict and receipt are recorded under `docs/evidence/` before any push or
      publication.

## Owner approval gate

Before publication the owner must confirm:

1. Repository name/visibility and remote destination.
2. Final review of README positioning and licence.
3. npm package name `universal-agent-workspace` and publication timing (optional).
4. Any additional harness profile or feature desired before first release.

Until that confirmation, do not add a remote, push branches, create a GitHub release or run
`npm publish`.
