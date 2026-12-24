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
- [x] Independent adversarial review by a fresh-context checker: round 6 PASS on `aeb8cef`
      (63 tests / 161 files baseline), prompt/setup-audit remediation in `6982bfe`, round 7 PASS
      on `6982bfe` (64 tests / 164 files at audit; see [round-7](evidence/2026-12-24-checker-review-round-7.md)).
- [x] Private GitHub publication approved by owner for review; repository stays PRIVATE, and
      public visibility / npm publication remain gated on separate owner approval.

## Owner approval gate

Before publication the owner must confirm:

1. Repository name/visibility and remote destination.
2. Final review of README positioning and licence.
3. npm package name `universal-agent-workspace` and publication timing (optional).
4. Any additional harness profile or feature desired before first release.

Until that confirmation, do not add a remote, push branches, create a GitHub release or run
`npm publish`.
