# Full-frontend overhaul and architecture hardening

A five-stage zero-exemption playbook for an existing frontend application. Use this when the scope
is the frontend and its architecture; use [PRODUCT-UX-OVERHAUL.md](PRODUCT-UX-OVERHAUL.md) when the
whole product, including UX subtraction and workflow redesign, is in scope. Read
[EXECUTION-PROTOCOL.md](EXECUTION-PROTOCOL.md) first; its operating rules, scoping and two-tier
directives, anti-cheating clauses and manifest/report contract bind every stage.

**Owner directives.** This file is the sole specification. Never invent, add, remove, reorder or
soften a requirement, stage, slot rule, prompt-slicing rule, anti-cheating clause or exit gate. The
orchestrator audits each stage report against the exact stage block and exit gates; on drift it
sends a correction or re-runs the stage before continuing. Execute as **five** isolated sequential
stages (1 -> 2 -> 3 -> 4 -> 5) using native subagents when available, one active at a time; use the
inline-phase fallback only when spawning is denied and record that fact. Never reuse an orchestrator
across projects. Check exclusive repository ownership before each stage.

**Zero-exemption scope.** No route, page, modal, drawer, panel, error screen, empty state, shared
component, stylesheet, utility or client module is exempt. Leave no TODOs, stubs, partial
migrations, parallel legacy files or unverified claims.

**Human approval gate (optional).** If the owner requests a review checkpoint after Stage 1, stop
after Stage 1 and wait for approval of the plan before launching Stage 2. Otherwise proceed
autonomously through all stages.

## Non-negotiable laws

### 1. Strict separation of concerns and explicit composition root

Organize modules by responsibility using the repository's idiomatic layout (for example
`models/`/`controllers/`/`views/`/`infrastructure/`, hexagonal/feature folders, or platform
equivalents):

- **Domain/state (models):** pure domain logic, math, schemas/types and state transitions. Zero UI
  framework, DOM, CSS, I/O, HTTP, storage or subprocess dependencies.
- **Orchestration (controllers):** workflow coordination, validation, routing glue, persistence,
  error mapping and async lifecycle. Never construct UI markup or embed domain math.
- **Presentation (views/components):** declarative rendering + typed intent dispatchers; only
  ephemeral UI state (popover open, hover/focus, local accessible animation). Zero direct fetch,
  I/O, subprocess calls, domain math or avoidable effect-driven state sync.
- **Adapters (infrastructure):** narrow mockable adapters for files, subprocesses, network/HTTP,
  WebSockets, storage, platform APIs and hardware.
- **Composition root:** the single narrow bootstrap entry wiring concrete adapters -> orchestration
  -> presentation; zero domain logic or markup.

### 2. Acyclic test-enforced boundaries

`presentation -> orchestration -> domain`; `orchestration -> adapter interfaces <- concrete
adapters`; `composition root -> presentation, orchestration, adapters`; `domain -> pure shared
schemas and constants only`. Enforce with automated static import/cycle tests in CI and **zero
exemption globs**.

### 3. Mechanical DRY

Identical code becomes one shared module. Similar code (variant components, handlers, forms,
tables, branches) becomes a parameterized procedure, descriptor table or generic/compound
component, eliminating boolean-prop sprawl. Zero copy-pasted helpers or near-duplicate branches.

### 4. Single source of truth

Store defaults, thresholds, validation schemas, API/IPC contracts, coordinate conventions and design
tokens (color roles across every supported theme, type scale, spacing, radii, shadows, fixed z-index
scale, motion durations/easings, breakpoints) in canonical machine-readable files. Generate derived
language bindings, CSS custom properties, theme configs and font declarations deterministically;
fail CI when generated artifacts drift. Share one canonical utility each for subprocess execution,
atomic writes, safe-path containment and coordinate transforms where applicable.

### 5. Prove behavior before and after

Lock current observable behavior with characterization/golden tests before refactoring. Preserve or
strictly improve observable behavior and external API/IPC/URL/storage contracts. Add interaction,
parity, security, fuzz/property and end-to-end tests. Separate Verified from hardware-, licence- or
environment-blocked. Never invent metrics, testimonials, logo walls, lorem ipsum or placeholder case
studies.

### 6. Anti-cheating clauses

No lint/type/boundary suppressions or unsafe type escapes. No deleted, skipped or relaxed golden
assertions. Delete orphaned components, stylesheets, helpers and exports once replaced. Build,
typecheck and existing tests pass at every stage, never deferred to Stage 5.

### 7. Identity distinctness and creative divergence

No two projects may look or feel interchangeable. Before locking a direction, strip
generic/AI-slop defaults from first principles; generate 5-10 genuinely different candidate
directions (at least one cross-domain analogy or bisociation, one inversion of the worst-UX, one
constraint-driven option and one hybrid); score them on subject truth, distinctness, anti-slop
distance, usability/accessibility and buildability; adversarially critique the winner; commit an
identity card, a compact divergence record and a swap-test against every locked entry in the
cross-project identity ledger. The committed direction differs on at least 4 of 6 axes (palette,
typography, layout archetype, signature motif, motion, copy voice) with zero shared signature or
formula. AI-sloppy defaults and another project's identity are blocking defects; the fresh-context
verifier checks identity fidelity, anti-slop and collisions. Use the generalized ledger record
schema, swap-test relabel rule and missing/unreadable-ledger fallback defined in the shared
identity directive of [EXECUTION-PROTOCOL.md](EXECUTION-PROTOCOL.md).

## Capability slots (generalized)

Slots resolve only locally installed, approved capabilities; install nothing without explicit
approval. A hub or router capability gives routing context only and never satisfies a stage slot.
Record the resolved slot-to-capability map (id, source/path, exact commands and results) in the
stage report before Stage 1. Precedence on conflict: these non-negotiable laws, then the locked
`DESIGN.md` / `ASSETS_MANIFEST.md` and SSOT tokens, then the stage slot rules, then auxiliary
references. Cardinality rules: **pick exactly 1** means one primary; **at most 1** means zero or
one; **conditional** loads only when its trigger matches; **CLI-only** is a bounded scanner whose
raw output spills to a log file with a compact summary in the report. If a slot has no installed
match, apply the embedded stage rules directly and record the fallback explicitly. Never load
future-stage capabilities or bulk-load competing peers.

## Stage 1 - Characterization, architecture audit and SSOT foundation

**Mission.** Lock behavior, wire contracts and DOM wiring; audit architecture/DRY/slop; build
canonical machine-readable SSOT + deterministic codegen + CI staleness gate + locked `DESIGN.md`
and `ASSETS_MANIFEST.md`. Read-only on visual styling.

**Capability slots (load only resolved Stage 1 matches).**

- **Slot A - Architecture Audit** (pick exactly 1 installed architecture/import-graph audit capability; conditional monorepo sub-check only when the repository is a monorepo).
- **Slot B - Design Memory & Product/Design Extraction** (pick exactly 1 primary read-only design-audit capability plus at most 2 references; never a redesign capability).
- **Slot C - Conditional Design-Tool Integration** (conditional - load only when design-file sources are present; otherwise N/A).
- **Slot D - Baseline Scanners** (CLI-only bounded scanners for anti-slop baseline and route/DOM wiring snapshot; embedded deterministic snapshot rules if none installed).
- **Disallowed:** any visual redesign or generation, animation or copy rewrite capability.

**Tasks**

1. **Inventory and wiring lock.** Catalog every route, view, component, store, controller/hook,
   adapter/service, stylesheet, utility and build/test config in the manifest with per-stage status
   `pending`. Record theme support and external contracts. Capture a deterministic route/DOM wiring
   snapshot (every route, link, form field, interactive control, event handler, heading) and run
   characterization/golden tests locking domain calculations, state transitions, API/IPC payloads
   and key rendered flows. All must pass on unmodified code.
2. **Architecture and DRY audit.** List every MVC leak, cycle, duplicate helper/branch/utility, dead
   file and hardcoded constant or token with `file:line`.
3. **SSOT and design contract.**
   - Canonical tokens (OKLCH/color roles for every supported theme, never raw black/white as the
     palette, fluid type scale, spacing, radii, layered shadows, fixed z-index scale, breakpoints,
     motion timings/easings) and app contracts (defaults, thresholds, schemas, coordinate
     conventions).
   - Deterministic codegen to CSS custom properties, font/theme bindings and typed bindings, plus
     a CI freshness check that fails on drift.
   - Lock `DESIGN.md` grounded in the real product: exact aesthetic direction, font pairings
     (chosen deliberately for the subject — system fonts are valid for zero-payload/native apps),
     spacing rhythm and surface recipe (flat, tonal, bordered, tactile or textured per chosen
     movement). Never codify accidental bugs or generic AI clichés. Record the **one-pass taste and
     constraint lock** (exact requested tabs/sections and exclusions, palette mood/accent pair,
     host target, motion posture, approved vs forbidden/raw/deferred assets, 2-3 real reference
     apps/sites inspected first, and visual calm limits); treat every user correction as a
     permanent lock so later passes never re-introduce rejected elements, photos, gimmicks or text
     walls.
   - Lock `ASSETS_MANIFEST.md`: exact pre-installed or approved visual, icon, shader, 3D,
     illustration, chart, motion and media libraries plus active external tool servers authorized
     for later stages. State that agents must not invent raw SVG icons, embed unedited raw assets
     marked inspiration-only, or install unapproved packages. Use [ASSET-CATALOG.md](ASSET-CATALOG.md)
     to choose a small cohesive subset.
4. **Baseline anti-slop/wiring snapshot** saved to an artifact for later parity comparison.

**Exit gates:** complete inventory + queue in manifest; goldens and existing build/typecheck pass
unmodified; baseline wiring snapshot saved; SSOT + codegen + drift gate pass; `DESIGN.md`,
`ASSETS_MANIFEST.md` and stage report written; checkpoint recorded.

## Stage 2 - Strict MVC decomposition, acyclic boundaries and mechanical DRY

**Mission.** Refactor all code into the layers from Law 1 with automated boundary enforcement, single
shared utilities and mechanical DRY. Keep goldens green with zero visual restyling.

**Capability slots (load only resolved Stage 2 matches).**

- **Slot A - Core Component Architecture** (pick exactly 1 primary component-architecture capability).
- **Slot B - Conditional Stack Slot** (pick at most 1 matching the repository stack: component-primitive library, mobile/native stack or alternative web framework; N/A when no stack matches).
- **Slot C - Code Simplification** (at most 1; embedded simplification rules if none installed).
- **Slot D - N/A in Stage 2** (no visual, copy, motion or feature-removal capability is loaded in this refactor stage).
- **Disallowed:** all visual aesthetic, palette/theme, animation and prose/copy capabilities.

**Tasks**

1. **Layered refactor** in micro-batches through the manifest until 100% verified, using Law 1.
2. **Canonical shared utilities:** one each where applicable for subprocess running, atomic file
   writes, safe-path normalization/containment and coordinate transforms. Delete duplicates and
   rewire callers.
3. **Mechanical DRY and dead-code purge:** merge identical helpers; collapse similar
   components/handlers/forms/tables/branches into parameterized procedures or compound components;
   delete orphaned files and unused exports.
4. **Boundary gate:** automated static import-graph and cycle test in CI with zero exemptions.
   Wire generated SSOT constants, schemas, defaults, thresholds and conventions through all layers.
5. **Code simplifier pass:** strip dead branches, redundant wrappers, nested ternaries and noisy
   comments without behavior change.

**Exit gates:** all Stage-2 items verified; boundary and cycle suite passes with zero exemptions and
no new suppressions; goldens + build/typecheck pass with preserved contracts; zero duplicate
utilities, copy-pasted clusters or orphaned legacy files; SSOT drift gate passes; report + checkpoint.

## Stage 3 - Zero-exemption visual overhaul, anti-slop rebuild and copy humanization

**Mission.** Rebuild the visual layer and UI copy across every screen, modal, drawer and state
inside Stage-2 views and Stage-1 tokens + asset allowlist. Locked `DESIGN.md` and SSOT tokens
override tool defaults. If a slot has no installed capability, apply these rules directly.

**Capability slots (strictly obey slot precedence and cardinality).**

- **Slot A - Primary Visual Authority** (pick exactly 1 highest-ranked installed capability; locked `DESIGN.md` + SSOT tokens override all theme defaults).
- **Slot B - Surgical UI Deslopper** (pick at most 1 aligned to locked `DESIGN.md`; surgical non-destructive correction of generic or sloppy UI; N/A if Slot A alone establishes the direction).
- **Slot C - Conditional Design-to-Code & Bespoke Media** (conditional - load only if needed: design-file to code, iterative design loop, or bespoke generative/editorial hero graphics - never generic gradient blobs; only approved asset primitives from `ASSETS_MANIFEST.md`; otherwise N/A).
- **Slot D - UI Copy & Microcopy Humanization** (pick 1 primary).
- **Disallowed:** micro-motion tuning capabilities (Stage 4) and browser QA harness capabilities (Stage 5).

**Tasks**

1. **Token-only styling.** 100% of colors, fonts, spacing, radii, shadows and z-index values come
   from generated SSOT tokens. Zero hardcoded literals or raw font strings outside canonical or
   generated files. Preserve parity across every supported theme; do not invent a broken dark mode
   or regress existing themes.
2. **Anti-slop floor on every view (separate defaults from intentional craft).** Ban unmotivated
   AI-slop defaults: purple/indigo/multicolor AI washes, neon glows, fading coordinate grids over
   radial glows, default-grotesque look-alike minimalism that ignores project identity, symmetric
   3-column icon-in-circle grids, nested cards-in-cards, decorative corner L-brackets/viewfinder
   ticks, empty dashed gallery placeholder boxes, unrequested stock or generated media replacing
   owner assets, emoji-as-icons or unstyled emoji bullets, fake OS/browser chrome, decorative
   status dots, and filler KPI rows. Check the workspace identity ledger before locking font
   pairings so two projects never share the same display/mono combination. Intentional typographic
   or domain choices explicitly requested by the user
   or justified in `DESIGN.md` (compact metadata separators, monospace specs/timestamps, editorial
   italic contrast, link arrows, domain HUD indicators, or flat clean surfaces) are valid and must
   not be stripped to silence a heuristic. **Visual calm and copy-density budget:** crowded,
   text-heavy panels read as AI slop; keep nav, dock, tab and action labels to 1-2 plain words,
   tuck secondary controls and explanations into progressive disclosure, stick strictly to
   requested navigation sections, and omit unrequested interactive gimmicks (fake clocks,
   decorative sliders, ornamental spinning icons). When media is deferred or declined, build an
   honest domain-native artifact (coded UI mockup plate with an accessible spotlight `<dialog>`,
   palette/material study, interactive canvas, diagram or strong typography) using only approved
   items from `ASSETS_MANIFEST.md`. Never install new assets without approval. For touch/mobile
   editors and color-critical media canvases, apply
   [MOBILE-AND-MEDIA-ERGONOMICS.md](../docs/MOBILE-AND-MEDIA-ERGONOMICS.md).
3. **Layout, safe-zone and platform adaptation.** On web targets use `overflow-x: clip` on root
   containers (no `100vw` hacks), `minmax(0, 1fr)` on media-bearing grid tracks,
   `overflow-wrap: break-word; min-width: 0` on display headings, and dynamic viewport height.
   Scope `1280x800` hero + primary action above the fold and `1920px` gutter caps to marketing,
   landing and reading surfaces; operational workbenches and full-bleed canvas apps may fill the
   viewport. Protect text over photos or live canvases with multi-stop contrast scrims verified on
   narrow mobile crops (`390px`), preserve SVG `viewBox`/stroke padding and check assets in every
   theme. On native desktop, mobile, TUI or canvas targets, apply the platform's equivalent token,
   layout, density and focus rules and mark web-only CSS/Open Graph checks `N/A`. Every screen has
   one clear reading order and one dominant primary action; use one accessible primitive library
   per surface and an alert dialog for destructive confirmation.
4. **Eight-state and real-data edge discipline.** Every interactive control and async view renders
   default, hover, focus-visible, active, disabled, loading (structural skeleton), inline error
   beside the action, and success/empty (one clear next action). Handle long unbroken strings with
   graceful wrap/truncation, 0/1/1,000+ item collections with pagination/virtualization, missing or
   broken media fallbacks, and offline/timeout recovery.
5. **Humanize all UI copy.** Purge AI-slop SaaS prose (revolutionize, seamless, elevate, tapestry,
   "not just X but Y"), filler subtitles, UI narration and unexplained jargon. Make every button,
   nav item, disclosure trigger, helper, empty state, confirmation and error specific, direct and
   plain.
6. **Wiring parity check.** Compare against Stage-1 snapshot and `approved_removed` ledger to prove
   zero unintended dropped routes, links, fields, handlers or headings.

**Exit gates:** all views/components verified; zero hardcoded color/font literals outside token
sources and zero orphaned legacy CSS; all interaction states (default, hover, focus-visible,
active, disabled, loading, error and success/empty) and stress cases wired through controllers
with zero MVC leaks; wiring parity + boundary + SSOT + goldens + build/typecheck pass; report +
checkpoint (note any documented exceptions; floor has zero waivers).

## Stage 4 - Design polish, motion physics, product visuals, accessibility and metadata

**Mission.** Layer tactile optical craft, compositor-only motion, WCAG 2.1 AA+ accessibility and
complete metadata across every view without rewriting layout/theme or violating MVC/SSOT. Product
stills or programmatic video assets load only when marketing pages or videos already exist.

**Capability slots (load only resolved Stage 4 matches).**

- **Slot A - Motion & Optical Craft** (pick exactly 1 primary motion/optical-craft capability; conditional view-transition or design-tool motion integration only when relevant).
- **Slot B - Conditional Product Stills & Programmatic Motion Assets** (conditional - load only when marketing pages or programmatic video assets already exist; otherwise N/A).
- **Slot C - Accessibility, Motion Performance & Metadata Gates** (pick exactly 1 primary audit/gate capability plus at most 2 helpers; embedded audit rules if none installed).
- **Slot D - N/A in Stage 4** (no layout, palette, copy rewrite or feature-change capability is loaded).
- **Disallowed:** layout or palette redesign capabilities (Stage 3) and copy or feature edits.

**Tasks**

1. **Optical and tactile craft.** Concentric radii (`outer = inner + padding`), optical alignment
   for asymmetric icons, minimum 40x40 px (44x44 target) non-overlapping hit areas, balanced heading
   wrap, pretty wrap for short body text, tabular numerals for tables/numbers, subtle neutral 1px
   inset outlines on edge-bleeding images, layered transparent elevation shadows, never block
   paste in inputs, safe-area-inset handling on fixed chrome. Optional approved tactile primitives
   (drawer, toast, command menu, carousel, drag-and-drop, muted-by-default sound) only when listed
   in `ASSETS_MANIFEST.md`.
2. **Compositor-only motion and safe scroll reveals.** Ban `transition: all` and `will-change: all`
   globally, plus blanket static `will-change: transform`. Animate only `transform` and `opacity`
   (never `width`, `height`, `top`, `left`, `margin`, `padding` or large blur/backdrop filters);
   drive sliding active indicators with `transform: translateX(...) scaleX(...)` on a fixed-width
   bar and re-measure on `document.fonts.ready`. Remember an ancestor `transform` traps
   `position: fixed` / `sticky` descendants. Never gate above-the-fold content behind JS
   `opacity: 0`; any scroll-reveal `IntersectionObserver` must include a bottom-scroll and
   anchor-jump reveal fallback so short bottom/footer/timeline sections never stall invisible.
   Motion is functional feedback on operational/tool surfaces (interaction feedback <=200ms,
   exits shorter than enters, subtle press `scale(0.96)`). On showcase, portfolio or marketing
   surfaces where the user explicitly asks for engaging, expressive motion, deliver intentional
   compositor-only choreography instead of stripping all energy — still zero layout thrash, zero
   AI glow, pause off-screen loops, honor `prefers-reduced-motion: reduce`, and keep all core
   content visible without motion or JavaScript.
3. **Accessibility.** Instant high-contrast focus rings, semantic landmarks, proper heading
   hierarchy, labels on icon-only buttons, keyboard navigation with focus trap/restoration in
   dialogs/menus/drawers, form autocomplete and described-by/invalid error links, verified contrast
   across all themes, non-drag alternatives for drag gestures.
4. **Metadata and document hygiene.** Complete title, description, canonical URL, social/Open Graph
   tags, favicons, structured data, color-scheme, explicit image dimensions (zero layout shift) and
   clean font loading.

**Exit gates:** zero `transition: all`, `will-change: all`, layout-property animation or decorative
motion spam; accessibility audit and keyboard flow pass on all red routes with zero critical/serious
violations; metadata audit clean on all routes; boundary + SSOT + goldens + build/typecheck pass;
report + checkpoint.

## Stage 5 - Fresh-context QA, browser verification, security/parity/fuzz and final proof

**Mission.** From fresh context with zero author bias, attack and verify the entire application with
real browser interaction, visual captures, security probes and fuzzing. Fix root causes and re-run the
full matrix.

**Capability slots (fresh-context QA and CLI-only scanners).**

- **Slot A - Visual, Wiring & Slop Gates** (pick exactly 1 primary fresh-context visual/slop gate capability; CLI-only scanner helpers allowed).
- **Slot B - Headless Browser, Exploratory QA & Interaction Probes** (pick at most 1 primary headless interaction/exploratory QA capability; conditional visual-loop tooling only when locally available; embedded browser checks if none).
- **Slot C - Prose / UI Copy Verification** (pick at most 1 copy-review capability; embedded copy-quality rules if none installed).
- **Slot D - N/A in Stage 5** (no redesign, feature, motion or copy-editing capability runs in the verifier stage; defects route back to the owning stage).
- **Disallowed:** any redesign, feature, motion or copy-editing capability; verification uses read-only gates/tests and fresh-context probes.

**Tasks**

1. **Complete verification matrix.**
   - Golden/characterization parity proves observable behavior matches or improves baseline.
   - Boundary, SSOT and hygiene gates: static import/cycle check, SSOT drift check, dead-code and
     unused-export check, anti-suppression scan.
   - Interaction and real-data stress: click/press, hover, keyboard focus, submit, loading,
     validation error, recovery, destructive confirmation, long strings, 0/1/1,000+ items, broken
     images, offline/timeout.
   - Security and web compliance: XSS/HTML-injection defenses (prefer `textContent` over
     `innerHTML`), URL/redirect validation, safe-path traversal containment, schema/untrusted input
     validation, zero unsafe HTML sinks or shell injection in adapters, zero client-bundle secrets.
     For public websites, also run [WEB-COMPLIANCE-CHECKLIST.md](../docs/WEB-COMPLIANCE-CHECKLIST.md)
     (non-lawyer disclaimer, privacy/accessibility pages, CSP/security headers, draft `noindex` vs
     public indexing, gitignored internal briefs/inventories).
   - Backend-to-frontend schema round-trip tests: bind real serialized backend output directly to
     frontend parser tests so nested array/tuple vs scalar mismatches fail CI instead of silently
     flattening charts/curves or zeroing state.
   - Safe live-device preflight and teardown (when testing on real mobile/desktop hardware): check
     battery, thermals, free storage, RAM and signing-key compatibility first; never run wildcard
     deletes inside shared user media folders (delete only exact tracked test-artifact filenames).
     See [MOBILE-AND-MEDIA-ERGONOMICS.md](../docs/MOBILE-AND-MEDIA-ERGONOMICS.md).
   - Fuzz/property tests on models, parsers, validators, reducers and transforms with empty, huge,
     NaN/Infinity, Unicode/RTL, malformed payloads and rapid repeated intents.
   - End-to-end smoke on the built production/preview app (ensure local embedded preview/test
     servers raise listen backlog above low defaults like `5` to avoid concurrent-fetch flakes, and
     send strict security headers): traverse core journeys across Chromium, Firefox and WebKit
     where available (plus HTML validation), asserting zero uncaught console errors, zero page
     errors and zero failed critical requests.
2. **Rendered multi-viewport visual, static-triage and copy verification.** Capture every supported
   theme across the target platform's viewport classes (on web: `360, 390, 430, 768, 1024, 1280,
   1440, 1920 px`) using a headless browser. Verify zero horizontal overflow, zero clipped/
   overlapping text, legible multi-stop scrims over bright canvas/image crops on narrow viewports,
   bottom/footer scroll reveals fully visible after scrolling to document end and anchor jumps,
   above-the-fold layout appropriate to the surface type, WCAG contrast, reduced-motion behavior and
   copy quality. Treat static anti-slop/style regex linter hits as triage leads, not automatic
   proof: classify each hit against rendered DOM, computed styles and screenshots as either a real
   defect or a documented waiver (never silently ignore a FAIL, and never break intentional
   user-chosen craft just to silence a heuristic). Before signing off on major UI proportions,
   compare live captures side by side with real public reference screenshots of comparable shipped
   products.
3. **Capped remediation loop.** Fix root causes within all laws and re-run the full suite. Cap at
   three remediation cycles per failure class in stage QA (post-plan conformance loops below allow
   up to five). Classify genuine external/hardware/licence blocks honestly.
4. **Cleanup and four-section final report:**
   1. Architecture, MVC, DRY and SSOT summary: layer map, boundary command and output, shared
      utilities, SSOT sources -> generated artifacts -> drift check, dead-code cleanup.
   2. Visual, motion, accessibility and copy summary: resolved capabilities per slot, wiring and
      rendered results across eight viewports, eight-state coverage, accessibility/metadata status,
      copy score, any documented exceptions.
   3. Verified matrix: exact commands and passes/fails by category (golden/parity, model,
      controller, interaction, security, fuzz, static boundary, SSOT drift, build/typecheck, E2E
      smoke).
   4. Hardware-, licence- or environment-blocked items with exact reason and local verification
      command.

## Plan-conformance verification loop

A frontend plan is only done when a fresh-context verifier (the `checker` role) passes in
plan-conformance mode:

1. The planner reads this entire playbook end to end first (every section, not only the current
   stage slots), reads [PRODUCT-UX-OVERHAUL.md](PRODUCT-UX-OVERHAUL.md) whole when named, maps
   tasks to stages and slots, and includes a section-by-section coverage log (section -> applied
   task ids or N/A with reason) plus the conformance checklist.
2. After implementation, a fresh-context checker reads the whole plan and this whole playbook,
   audits every task, acceptance criterion, task-contract field, stage exit gate and law against
   the real diff, runs the repository's real gates and tests, and scans for gaps, bugs, stubs,
   placeholders, suppressions, weakened tests and skipped gates. It never mutates the tree and
   quotes exact commands and exit codes.
3. It returns strict `VERDICT: PASS | FAIL`, coverage, `file:line` defects and a remediation
   packet. On FAIL the implementer fixes every blocking defect inside plan and playbook rules and
   a NEW fresh-context checker re-audits. Loop until PASS. Cap at five remediation cycles per
   failure class, then report Blocked honestly with exact commands; never claim done on partial.

## Plan quality floor and machine-readable task specs

For full-redo, first-run or cross-session external planning handoffs, apply
[PLAN-QUALITY-CONTRACT.md](../docs/PLAN-QUALITY-CONTRACT.md) and gate the plan with
`node scripts/plan-gate.mjs <plan.md> --spec playbooks/FRONTEND-OVERHAUL.md` before implementation
(size/line floors, `path:line` density, live-spec SHA-256 verification, 10-section spine, all 17
per-task contract fields and companion `task-specs/<project>-task-specs.json` at `>= 8 KB/task`).

## Capability and asset references

Use locally installed capabilities only; record resolved ids; never install without approval. For the
generalized visual, graphics, component, media and external-tool categories and the baseline anti-slop
contract, see [ASSET-CATALOG.md](ASSET-CATALOG.md).
