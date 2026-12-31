# Specification index

Every document, what it owns, and the one class of value it is allowed to define. Every top-level
`docs/NN-*.md` file must appear in the table below; `scripts/docs_gate.mjs` enforces it.

| Document | Owns | Canonical values |
|---|---|---|
| [STATUS.md](STATUS.md) | Fixed, safety, provisional and open decisions | Decision status |
| [DOCS-PROTOCOL.md](DOCS-PROTOCOL.md) | Writing, evidence and formatting rules | Documentation method |
| [WRITING-STANDARD.md](WRITING-STANDARD.md) | Simplified Technical English writing rules | Writing style |
| [00-RULES.md](00-RULES.md) | External constraints, deadlines, platform limits | Fixed facts |
| [01-PRD.md](01-PRD.md) | Users, goals, anti-goals, requirements | Requirement ids |
| [02-TRD.md](02-TRD.md) | Stack, modules, boundaries, deployment | Module boundaries |
| [03-APP-FLOW.md](03-APP-FLOW.md) | Journeys, states, failure flows | Surface and state names |
| [04-DESIGN-BRIEF.md](04-DESIGN-BRIEF.md) | Design direction, tokens, screens, accessibility | Design direction |
| [05-SCHEMA.md](05-SCHEMA.md) | Entities, invariants, retention, migrations | Schema and invariants |
| [06-MASTER-PLAN.md](06-MASTER-PLAN.md) | Work breakdown, dependencies, gates | Phase exits |
| [07-DOMAIN-SPEC.md](07-DOMAIN-SPEC.md) | First domain-specific rules (rename or copy) | Domain values |
| [13-VERIFICATION.md](13-VERIFICATION.md) | Test pyramid, drills, gate definition | Verification matrix |
| [14-OPERATIONS.md](14-OPERATIONS.md) | Runbook, incidents, recovery | Operational steps |
| [15-TEAM-GOVERNANCE.md](15-TEAM-GOVERNANCE.md) | Roles, cadence, change control | Decision rights |
| [16-glossary.md](16-glossary.md) | Terms | Definitions |
| [17-SECURITY-THREAT-MODEL.md](17-SECURITY-THREAT-MODEL.md) | Threats, trust boundaries, controls | Security controls |
| [../DESIGN.md](../DESIGN.md) | Locked visual contract | Design tokens and rules |
| [../PRODUCT.md](../PRODUCT.md) | Product contract and red routes | Red routes |
| [../ASSETS_MANIFEST.md](../ASSETS_MANIFEST.md) | Approved assets and libraries | Asset allowlist |
| [../ROADMAP.md](../ROADMAP.md) | One-page timeline | Milestones |
| [decisions/ADR-000-template.md](decisions/ADR-000-template.md) | Dated decisions | Supersession |
| [research/README.md](research/README.md) | External evidence briefs | Research claims |
| [evidence/README.md](evidence/README.md) | Gate, drill and release receipts | Evidence |
| [templates/pre-ship-review.md](templates/pre-ship-review.md) | Pre-ship review skeleton | Review shape |
| [../scripts/gate.mjs](../scripts/gate.mjs) | Repository gate | Gate |
| [../tasks/NOW.md](../tasks/NOW.md) | Live task state | Next actions |
| [../AGENTS.md](../AGENTS.md) | Agent rules, invariants and read order | Agent instructions |
| [../CLAUDE.md](../CLAUDE.md) | Harness adapter; defers to AGENTS.md | No new rules |
| [../README.md](../README.md) | Entry point and read order | Overview |

## Conflict rule

If two documents disagree, the more specific document wins for its own value, and the disagreement
is a defect to fix in the other document the same day. An external rule in `00-RULES.md` beats a
product choice; a safety commitment in `STATUS.md` beats a convenience; a domain spec beats a
general summary. Record the resolution in the owning document or an ADR.
