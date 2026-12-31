# Specification index

Which document owns which fact in this repository. When two documents disagree, the owner listed
here wins and the other is a defect to fix the same day.

| Document | Owns |
|---|---|
| [README.md](../README.md) | Entry point, overview, quick start, positioning |
| [AGENTS.md](../AGENTS.md) | Agent instructions for this repo, balanced self-governance rules |
| [SELF-GOVERNANCE.md](SELF-GOVERNANCE.md) | Lightweight default vs when a playbook is warranted |
| [STATUS.md](STATUS.md) | Fixed, safety, provisional and open decisions |
| [DOCS-PROTOCOL.md](DOCS-PROTOCOL.md) | Document types, certainty classes, evidence receipts |
| [WRITING-STANDARD.md](WRITING-STANDARD.md) | Simplified Technical English writing rules (ASD-STE100 adapted), document modes, style gate scope |
| [SKILLS-PACK.md](SKILLS-PACK.md) | Built-in original skills catalog, invocation, provenance and contribution rules |
| [VERIFICATION.md](VERIFICATION.md) | Gate commands, verification layers, release proof |
| [TECHNICAL-ARCHITECTURE.md](TECHNICAL-ARCHITECTURE.md) | Module boundaries, data flow, invariants of the toolkit |
| [CLI.md](CLI.md) | CLI commands, flags, exit codes |
| [UNIVERSAL-LAYOUT.md](UNIVERSAL-LAYOUT.md) | Curated workspace layout and exclusion rationale |
| [REPO-LAYOUT.md](REPO-LAYOUT.md) | Full repository blueprint, add-only repo audit/build flow and built-in skills |
| [HARNESS-ADAPTERS.md](HARNESS-ADAPTERS.md) | Harness detection, support levels, connector plan/apply rules |
| [AGENT-ROSTER.md](AGENT-ROSTER.md) | Canonical subagent roster and how every harness discovers roles |
| [MODEL-ROUTING.md](MODEL-ROUTING.md) | Fallback config schema, planner rules, plugin behavior |
| [MODEL-PRESETS.md](MODEL-PRESETS.md) | Vendor-neutral model-class presets, Turn-1 budgets, KV-cache hygiene, circuit-breaker defaults |
| [OPENCODE-PROFILE.md](OPENCODE-PROFILE.md) | Portable OpenCode preferences, config template, role definitions |
| [INSTALL-PROMPT.md](INSTALL-PROMPT.md) | Copy-paste setup and harness-connection prompt |
| [EXTENSIONS.md](EXTENSIONS.md) | Optional plugins and MCP/tool-server spaces, candidate categories, approval and safety checklist |
| [PLAYBOOKS.md](PLAYBOOKS.md) | Generalized playbooks: scope, stages, sourced material |
| [PLAN-QUALITY-CONTRACT.md](PLAN-QUALITY-CONTRACT.md) | Full-redo/first-run frontend plan detail floor, task-spec JSON schema, live-spec SHA-256 check |
| [STYLE-MOVEMENTS.md](STYLE-MOVEMENTS.md) | 16-movement creative style library and anti-monoculture rotation rules |
| [MOBILE-AND-MEDIA-ERGONOMICS.md](MOBILE-AND-MEDIA-ERGONOMICS.md) | Touch docks, presented-bounds clipping, slider pills, schema round-trip checks, safe device debugging |
| [WEB-COMPLIANCE-CHECKLIST.md](WEB-COMPLIANCE-CHECKLIST.md) | Owner-facing privacy, WCAG, CSP/security header, static-host and gimmick-free showcase checklist |
| [PUBLIC-RELEASE.md](PUBLIC-RELEASE.md) | Public-release readiness, hygiene, licence, publish gate |
| [WORKSPACE-PROVENANCE.md](WORKSPACE-PROVENANCE.md) | What was generalized from the live workspace, drift notes, resync audit |
| [research/](research/) | Dated external research briefs with primary citations |
| [decisions/](decisions/) | Append-only architecture decision records |
| [evidence/](evidence/) | Gate and review receipts |
| [templates/](templates/) | Reusable deliverable templates |
| [../tasks/NOW.md](../tasks/NOW.md) | Live worklist and command receipts |
| [../playbooks/](../playbooks/) | Generalized operating playbooks and templates |
| [../profiles/](../profiles/) | Portable harness profiles (preferences, roles, roster, fallback) |
| [../layout/](../layout/) | Machine-readable layout manifests (SSOT for CLI and docs) |
| [../blueprints/](../blueprints/) | Generated workspace and repository scaffold templates |
| [../skills-pack/](../skills-pack/repo-builder/SKILL.md) | Original generalized built-in skills; membership owned by `bundledSkills` in the repo manifest |
| [../scripts/public-gate.mjs](../scripts/public-gate.mjs) | Public hygiene, licence, secret and consistency gate |
| [../scripts/doc-style.mjs](../scripts/doc-style.mjs) | Simplified Technical English style gate for the enforced scope |
| [../scripts/plan-gate.mjs](../scripts/plan-gate.mjs) | Deterministic frontend plan-quality and task-spec JSON gate |
| [../scripts/resync-audit.mjs](../scripts/resync-audit.mjs) | Read-only top-level drift audit against the curated workspace manifest |
| [../scripts/verify.mjs](../scripts/verify.mjs) | Full verification runner |

## Conflict rule

The more specific owner wins for its own value. Safety commitments in `STATUS.md` beat
convenience. The layout manifests beat prose when they disagree about what is shipped, and the
disagreement is fixed the same day.
