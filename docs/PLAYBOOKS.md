# Playbooks

Generalized, vendor-neutral operating playbooks for large multi-stage overhauls. They preserve the
process knowledge of the source handbooks without naming third-party skills, repositories,
vendors or licence-encumbered material.

| File | Use when |
|---|---|
| [EXECUTION-PROTOCOL.md](../playbooks/EXECUTION-PROTOCOL.md) | Always first for staged work. Operating rules, git safety, prompt slicing, micro-batching, owner directives (scoping, two-tier planning/implementation, whole-file planner reads with section coverage logs, fresh-context plan-conformance loop, identity distinctness/creative divergence), read-only subagent boundaries, anti-cheating clauses, manifest/report schema and section 8 generalized engineering discipline (decision-tree interview, tracer slices, test seams, failing reproduction, two-axis review, evidence grading, subtract/encode, Simplified Technical English, handoffs, layered skills, reversibility, instrument checks, quota and permission stop conditions) |
| [HARNESS-OPTIMIZATION.md](../playbooks/HARNESS-OPTIMIZATION.md) | Hardening an agent harness: architecture, edit interface (ACI), context/caching, compaction, memory, orchestration, security, sandboxing, observability and fresh-context QA (6 stages). Also describes balanced-scale self-application to this repository |
| [PRODUCT-UX-OVERHAUL.md](../playbooks/PRODUCT-UX-OVERHAUL.md) | Streamlining a product end to end: purpose lock, red routes, MVC, UX subtraction, visual anti-slop, copy, motion, accessibility, metadata and adversarial QA (6 stages) |
| [FRONTEND-OVERHAUL.md](../playbooks/FRONTEND-OVERHAUL.md) | Frontend-focused hardening with architecture/SSOT foundation, MVC/DRY, anti-slop/copy, polish/motion/a11y and fresh-context QA (5 stages), named Slot A-D capability roles with cardinality/conditional rules and per-stage Disallowed boundaries, asset allowlist, identity divergence and final report |
| [ASSET-CATALOG.md](../playbooks/ASSET-CATALOG.md) | Vendor-neutral visual, component, media and external-tool categories plus the three-file anti-slop contract |

Templates: [templates/red-routes.md](../playbooks/templates/red-routes.md) and
[templates/stage-report.md](../playbooks/templates/stage-report.md). Full-redo/first-run frontend
planning detail floors, task-spec JSON schema and live-spec SHA-256 verification live in
[PLAN-QUALITY-CONTRACT.md](PLAN-QUALITY-CONTRACT.md) (`node scripts/plan-gate.mjs`).

## Source material preserved

The playbooks generalize three source handbooks:

1. **Harness handoff** -> `HARNESS-OPTIMIZATION.md` plus `EXECUTION-PROTOCOL.md`: `Agent = Model +
   Harness`; model proposes, harness validates/authorizes/executes/observes/recovers; binding
   execution rules; 6 isolated stages; non-negotiable laws (subtraction first, KV-cache prefix
   stability, constrained action masking, tiered compression and crash-safe pre-compact marker,
   context reset, two-layer plain-file memory with promotion/pruning, budget-aware model routing,
   self-correcting edit interface, tiered tools, decoupled runtime with one composition root,
   acyclic test-enforced boundaries, SSOT, complete mediation, out-of-band provenance,
   dual-wall fail-closed sandbox, credential isolation, OpenTelemetry-style traces with zero
   secret leakage); per-stage exit gates; benchmark/chaos/red-team verification matrix.
2. **Product/UX handoff** -> `PRODUCT-UX-OVERHAUL.md`: purpose lock, rescue-don't-rewrite, maximum
   3 red routes, no clutter-by-addition, four-cost friction discipline, Tesler's law and two-layer
   progressive disclosure, zero silent failures, strict MVC, acyclic boundaries, DRY, SSOT
   codegen, behavior proof before/after, anti-cheating clauses, 6 stages, 8 states and real-data
   edge discipline, 8 viewport widths, WCAG 2.1 AA+, compositor-only motion, metadata hygiene,
   security/fuzz/E2E matrix, capped remediation, five-section report.
3. **Frontend handoff** -> `FRONTEND-OVERHAUL.md` and `ASSET-CATALOG.md`: 5-stage sequence, locked
   `DESIGN.md` and `ASSETS_MANIFEST.md`, anti-slop floor, humanized copy, optical/tactile craft,
   motion physics, accessibility, metadata, rendered verification, asset/tool categories and the
   four-section report. Owner directives (scoping and two-tier execution, plan-conformance
   verification loop, whole-file planner read with section-by-section coverage log) bind all
   playbooks through `EXECUTION-PROTOCOL.md`.

4. **Public skill corpora and Simplified Technical English** -> `EXECUTION-PROTOCOL.md` section 8,
   the original built-in skills in `skills-pack/`, `docs/WRITING-STANDARD.md` and the profile/role
   prompts: decision-tree interviews, tracer slices, test seams, failing reproduction, two-axis
   review, evidence grading, subtract and encode, STE writing rules, handoffs and reversibility
   (citations in `docs/research/`).

All direct third-party repository/vendor/skill names and licence-encumbered content were
removed. Capability slots are resolved to whatever is locally installed in the running harness,
with the written stage rules as the fallback.
