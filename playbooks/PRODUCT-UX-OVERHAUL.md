# Product streamlining, user-experience and full-frontend overhaul

A zero-exemption product and frontend playbook for applications that have grown dense, cumbersome or
diluted by incremental features. Its mandate is **not** to add features, settings, dashboards,
onboarding tours or decorative polish. Restore the app's sole purpose, remove unnecessary physical,
cognitive and time friction for real users, harden every production seam, and bring every surviving
flow to production craft.

Read [EXECUTION-PROTOCOL.md](EXECUTION-PROTOCOL.md) first; its operating rules, scoping/two-tier
directives, anti-cheating clauses and manifest/report contract bind every stage. No route, page,
modal, drawer, dashboard panel, form, error screen, empty state, shared component, stylesheet,
utility, API boundary or client module is exempt. Leave no TODOs, stubs, partial migrations,
parallel legacy files, silent failures or unverified claims.

**Six isolated sequential stages:** discovery (read-only) -> MVC/boundary hardening -> UX
subtraction and flow -> visual anti-slop and copy -> polish, motion, accessibility and metadata ->
fresh-context QA and proof. If native subagents are unavailable, run them as six strict sequential
phases and record the fallback. **Optional human approval gate:** if the owner requests a review
checkpoint after Stage 1, stop after Stage 1 and wait for approval of the subtraction-first plan
before launching Stage 2; otherwise proceed autonomously through all stages.

## Non-negotiable product, UX and engineering laws

### 1. Purpose lock, subtraction first, rescue rule

- **Rescue, don't rewrite.** Preserve validated working core business logic and data models unless
  fundamentally broken. Simplify, streamline and harden surgically.
- **Red-route supremacy.** Every screen, panel, control, widget, setting and navigation slot must
  justify itself against the app's **1-3 red routes** - the high-frequency, high-value end-to-end
  journeys delivering most real value. Anything competing is cut, consolidated or demoted.
- **No clutter-by-addition.** Never solve clutter with an onboarding overlay, dashboard builder or
  more toggles. Solve it by removing, merging, defaulting and sequencing.

### 2. Ergonomics, progressive disclosure and zero silent failures

- **Four-cost friction discipline.** Minimize **physical** cost (clicks, typing, scroll, tiny or
  awkward targets, page jumps), **decision** cost (parallel choices, competing primary actions,
  duplicate labels, jargon), **memory** cost (recalling values across tabs, reset state) and
  **time/attention** cost (blocking spinners, layout shift, toast spam, unsolicited popups).
  Remove accidental friction; preserve intentional safety friction for destructive, financial or
  irreversible actions. Prefer instant undo over nag dialogs for reversible actions.
- **Tesler's law and two-layer progressive disclosure.** Absorb complexity through opinionated
  defaults, smart inference, pre-fills and remembered last-used choices; never dump engineering
  internals on users as toggles. Limit primary views to **4-7 logical chunks** and demote secondary
  or power controls behind at most **two levels** with unmistakable information scent, without
  burying frequent red-route actions.
- **Zero silent failures and production seams.** Validate input, authentication, permissions and
  critical business rules on the server/controller boundary, never only by hiding UI. Leak zero
  secrets into client bundles. Add timeouts, idempotent mutations so double-clicks cannot duplicate
  records or charges, plain-language recovery errors, and zero swallowed catches or raw stack traces.

### 3. Strict MVC, separation of concerns and explicit composition root

- **Models (`models/`):** pure domain logic, math, schemas/types and state transitions. Zero UI
  framework, DOM, CSS, I/O, HTTP, storage or subprocess dependencies.
- **Controllers (`controllers/`):** orchestration, validation, routing glue, persistence
  coordination, error mapping, idempotency, cancellation and async lifecycle. Never build UI
  markup/JSX/HTML or embed domain math.
- **Views (`views/`, `components/`):** declarative presentation of state/view-models plus typed
  user-intent dispatchers. Pure ephemeral presentation state (open popover, hover/focus, local
  animation inside accessible primitives) is allowed. Zero direct fetch, file/storage I/O,
  subprocess calls or domain math.
- **Infrastructure/adapters (`infrastructure/`):** wrap file I/O, subprocesses, network/HTTP,
  WebSockets, storage, browser APIs and hardware access behind narrow mockable interfaces.
- **Composition root (`app/` or one bootstrap module):** the only place that instantiates concrete
  adapters and wires adapters -> controllers -> views. Zero domain logic or UI markup.

### 4. Acyclic, test-enforced boundaries

Enforce one-way dependencies: `views -> controllers -> models`,
`controllers -> infrastructure interfaces <- infrastructure adapters`,
`composition root -> views, controllers, adapters`, and `models -> pure shared schemas/constants
only`. Add an automated static import check to tests and CI with **zero exemption globs**.

### 5. Mechanical DRY

Identical code becomes one shared procedure/module. Similar code (variants, per-screen handlers,
parallel form/card/table/API patterns) becomes a parameterized procedure, declarative descriptor
table or generic/compound component. Zero copy-pasted helpers, near-duplicate branches or boolean-
prop sprawl.

### 6. Single source of truth for contracts, defaults and design systems

Store defaults, thresholds, validation schemas, API/IPC contracts, coordinate conventions and
design tokens (color roles across supported themes, type scale, spacing, radii, shadows, fixed
z-index scale, motion durations/easings, breakpoints) in canonical machine-readable files. Generate
language bindings, types, CSS custom properties, themes and font declarations deterministically;
fail CI when generated artifacts drift or are hand-edited. Share one canonical implementation each
for subprocess execution, atomic writes, safe-path containment and coordinate transforms where
applicable.

### 7. Prove behavior before and after

Lock observable behavior with characterization/golden tests before refactoring. Preserve or improve
all red-route outcomes and external wire/API/IPC/URL/storage contracts. Any intentionally cut or
consolidated screen/control must be logged as `approved_removed` with a replacement or rationale so
parity checks distinguish streamlining from regression. Separate **Verified** (commands + output)
from **hardware-, licence- or environment-blocked**.

### 8. Anti-cheating and anti-bypass clauses

No new lint/type/boundary suppressions or unsafe type escapes. Never delete, skip or relax golden
tests except for assertions explicitly mapped to an `approved_removed` item. Delete orphaned
components, routes, stylesheets, helpers, exports and dependencies once replaced. Build, typecheck
and existing tests pass at the end of every stage, never deferred to the final stage.

### 9. Identity distinctness and creative divergence

No two projects may look or feel interchangeable. Before locking a visual direction, strip
generic/AI-slop defaults from first principles; generate 5-10 genuinely different candidate
directions (include at least one cross-domain analogy or bisociation, one inversion of the
worst-UX, one constraint-driven option and one hybrid); score them on subject truth, distinctness,
anti-slop distance, usability/accessibility and buildability; adversarially critique the winner.
Commit an identity card, a compact divergence record and a swap-test against every locked entry in
the cross-project identity ledger: differ on at least 4 of 6 axes (palette, typography, layout
archetype, signature motif, motion, copy voice) with zero shared signature or formula. AI-sloppy
defaults and any other project's identity are blocking defects; the fresh-context verifier checks
identity fidelity, anti-slop and collisions. Use the generalized ledger record schema, swap-test
relabel rule and missing/unreadable-ledger fallback defined in the shared identity directive of
[EXECUTION-PROTOCOL.md](EXECUTION-PROTOCOL.md).

## Capability slots (generalized)

Slots resolve only locally installed, approved capabilities; install nothing without explicit
approval. A hub or router capability gives routing context only and never satisfies a stage slot.
Record the resolved slot-to-capability map (id, source/path, exact commands and results) in the
stage report before Stage 1. Precedence on conflict: these non-negotiable laws, then the locked
`DESIGN.md` / `PRODUCT.md` and SSOT tokens, then the stage slot rules, then auxiliary references.
Cardinality rules: **pick exactly 1** means one primary; **at most 1** means zero or one;
**conditional** loads only when its trigger matches; **CLI-only** is a bounded scanner whose raw
output spills to a log file with a compact summary in the report. If a slot has no installed
match, apply the embedded stage rules directly and record the fallback explicitly. Never load
future-stage capabilities or bulk-load competing peers.

## Stage 1 - Forensic product discovery, six-axis friction audit, design lock and SSOT foundation

**Mission.** Lock purpose, red routes, bloat map, existing behavior and wiring. Audit six axes.
Build canonical SSOT + deterministic codegen + drift gate and locked `DESIGN.md` / `PRODUCT.md`,
then produce a prioritized subtraction-first plan. **Read-only on production UI and behavior.**

**Capability slots (load only resolved Stage 1 matches).**

- **Slot A - Architecture Audit** (pick exactly 1 installed architecture/import-graph audit capability; conditional monorepo sub-check only when the repository is a monorepo).
- **Slot B - Design Memory & Product/Design Extraction** (pick exactly 1 primary read-only design-audit capability plus at most 2 references; never a redesign capability).
- **Slot C - Conditional Design-Tool Integration** (conditional - load only when design-file sources are present; otherwise N/A).
- **Slot D - Baseline Scanners** (CLI-only bounded scanners for anti-slop baseline and route/DOM wiring snapshot; embedded deterministic snapshot rules if none installed).
- **Disallowed:** any visual redesign or generation, animation, copy rewrite or production code refactor capability.

**Tasks**

1. **Forensic discovery and purpose lock** (write red-route/bloat artifact):
   - **One-sentence purpose:** the single primary job a user opens the app to do.
   - **Red routes (maximum 3):** each high-frequency, high-value end-to-end journey delivering most
     value, with step-by-step current flow and click/decision/screen counts.
   - **Bloat map:** every screen, panel, widget, toggle, redundant view or secondary flow competing
     with red routes, tagged `CUT`, `MERGE -> target` or `DEMOTE -> layer 2 trigger`.
2. **Zero-exemption inventory.** Catalog every file, route, view, component, store,
   controller/hook, adapter/service, API boundary, stylesheet, utility and build/test config in the
   manifest. Note theme support (single vs light+dark) and external API/IPC/URL/storage contracts.
3. **Behavior and wiring lock before production edits.**
   - Run a deterministic baseline scanner or DOM/route wiring snapshot capturing every route, link,
     form field, interactive control, event handler and heading.
   - Author and run characterization/golden tests locking working domain logic, state transitions,
     API/IPC payloads and key rendered red-route behavior.
4. **Six-axis audit with `file:line` evidence.**
   - **Axis 1 - four-pass interaction cost:** physical, decision, memory and time/attention cost on
     every red route, plus the intentional safety friction that must stay.
   - **Axis 2 - complexity and feature creep:** exposed engineering toggles replaceable by defaults
     or inference; views beyond 4-7 primary chunks; controls buried more than two levels deep or
     lacking scent; redundant workflows.
   - **Axis 3 - anti-slop UI, hierarchy and convention audit:** filler KPI card rows, all-caps micro
     headers, decorative pulsing/green dots, filler subtitles, nested cards, excess pill badges,
     gradient washes, competing primary buttons, cramped walls or wasteful empty hero banners,
     broken Enter/Esc/Tab/placement conventions.
   - **Axis 4 - eight-state and real-data gaps:** map every view, list, detail, form and async
     action against the canonical eight states (default, hover, focus-visible, active, disabled,
     loading, error and success/empty) and real-data edges: first-time/zero-match/cleared empty
     copy, partial (1/3/500+ items), imperfect data (long strings, missing media, nulls, narrow
     viewports), dead clicks and offline/timeout recovery.
   - **Axis 5 - continuity, ergonomics and production seams:** missing URL/filter/tab persistence,
     unprotected unsaved work, dead ends, missing input/upload boundary validation, UI-only auth,
     client secret leaks, missing async timeouts/idempotency, console log spam, swallowed catches.
   - **Axis 6 - architecture and DRY:** MVC leaks, cycles, duplicate helpers/branches/utilities,
     dead files, hardcoded constants/tokens.
5. **Canonical SSOT, codegen, drift gate and locked design contract.**
   - Machine-readable tokens (color roles per supported theme, type scale, spacing, radii, shadows,
     fixed z-index scale, breakpoints, motion durations/easings) and app contracts (defaults,
     thresholds, validation schemas, API/IPC contracts, coordinate conventions).
   - Deterministic codegen for CSS variables, theme/font bindings and typed bindings, plus CI
     staleness gate.
   - Lock root `DESIGN.md` and `PRODUCT.md` (and a design-system memory file if used) to one
     committed visual direction and strict motion budget grounded in the real product.
6. **Prioritized subtraction-first plan:** cut and consolidate -> architecture/DRY/backend seams ->
   red-route streamlining and continuity -> visual and copy de-slop -> motion/optical/accessibility
   polish -> adversarial QA.

**Exit gates:** red-route/bloat artifact complete; full inventory in manifest; golden tests and
existing build/typecheck pass unmodified; baseline wiring snapshot saved; SSOT + codegen + drift
gate pass; design/product contracts and stage report written; checkpoint recorded.

## Stage 2 - Strict MVC decomposition, acyclic boundaries, DRY and production-seam hardening

**Mission.** Refactor all code into the four-layer MVC + infrastructure + composition root with
automated static boundary checks, canonical shared utilities, mechanical DRY and hardened production
boundaries (validation, server-side integrity, idempotency, timeouts, structured errors). Keep
golden tests green. No visual restyling or UX removals yet.

**Capability slots (load only resolved Stage 2 matches).**

- **Slot A - Core Component Architecture** (pick exactly 1 primary component-architecture capability).
- **Slot B - Conditional Stack Slot** (pick at most 1 matching the repository stack: component-primitive library, mobile/native stack or alternative web framework; N/A when no stack matches).
- **Slot C - Code Simplification** (at most 1; embedded simplification rules if none installed).
- **Slot D - N/A in Stage 2** (no visual, copy, motion or UX-removal capability is loaded while hardening architecture and seams).
- **Disallowed:** all visual aesthetic, palette/theme, animation, copy rewrite and UX-feature removal capabilities.

**Tasks**

1. **Layered refactor** (micro-batch until 100% verified) using the layer definitions above.
   Eliminate avoidable derived-state synchronization in views.
2. **Production seam hardening.**
   - Validate all form, upload, query and API/IPC inputs against canonical schemas; reject empty,
     null, malformed and oversized payloads with structured field-level errors.
   - Enforce auth, permissions and critical invariants on the server/backend/controller boundary;
     verify zero secrets or privileged keys in client bundles.
   - Add request timeouts, abort/stale-request cancellation, error boundaries, graceful fallbacks
     and idempotency guards or pending locks so retries and double-clicks cannot duplicate records
     or charges.
   - Remove stray debug logs and swallowed catches; emit structured logs without sensitive data or
     raw stack traces to clients.
3. **Single canonical shared utilities.** One implementation each where applicable: subprocess
   runner, atomic file writer, safe-path normalization/containment, coordinate transforms. Delete
   duplicates and rewire callers.
4. **Mechanical DRY and dead-code purge.** Merge identical helpers; collapse similar
   components/handlers/forms/tables/branches into parameterized procedures or descriptors; delete
   orphaned legacy files and unused exports.
5. **Acyclic boundary gate.** Static import/cycle test in CI with zero exemption globs; wire SSOT
   constants and schemas through all layers.
6. **Code simplifier pass.** Remove dead branches, redundant wrappers, nested ternaries and noisy
   comments without changing behavior.

**Exit gates:** all Stage-2 items verified; boundary test passes with zero exemptions and no new
suppressions; boundary validation, server checks, timeouts, idempotency, no swallowed catches and no
secret leaks verified; Stage-1 goldens + build/typecheck pass with preserved wire/URL contracts; zero
duplicate utilities or orphaned files; SSOT drift gate passes; report + checkpoint.

## Stage 3 - Subtraction-first UX streamlining, red-route workflows, progressive disclosure and continuity

**Mission.** Execute approved streamlining strictly inside Stage-2 boundaries. Cut bloat, merge
duplicate workflows, reduce friction across all four costs, absorb complexity via defaults and
two-layer progressive disclosure, enforce URL/state continuity and unsaved-work safety, and wire
all interaction states through controllers. Focus on structure and ergonomics; defer visual styling.

**Capability slots (load only resolved Stage 3 matches).**

- **Slot A - Component & Workflow Ergonomics** (pick exactly 1 primary accessible-drawer/dialog/command-palette/compound-primitive capability matched to the repository stack).
- **Slot B - Conditional Matched Stack Slot** (load only the one stack slot matching Stage 2's conditional stack resolution: component-primitive library, mobile/native stack or alternative web framework; otherwise N/A).
- **Slot C - N/A in Stage 3** (visual redesign, micro-motion and browser QA capabilities are deferred to later stages).
- **Slot D - N/A in Stage 3** (copy humanization is deferred to Stage 4).
- **Disallowed:** palette/theme/typography redesign capabilities (Stage 4), micro-motion physics capabilities (Stage 5) and browser QA harness capabilities (Stage 6).

**Tasks**

1. **Execute the bloat map.** Delete approved dead or competing screens, vanity dashboards,
   redundant tabs, duplicate flows and exposed engineering toggles, including orphaned controllers,
   models, routes, CSS and dependencies. Merge overlapping workflows into one cohesive surface.
   Record every removal or merge as `approved_removed` with replacement; update only directly
   affected golden expectations with justification.
2. **Eliminate red-route friction.**
   - **Physical:** replace multi-step detours and full-page jumps with inline edit, contextual
     drawers or keyboard-first shortcuts; keep primary actions in natural reach.
   - **Decision:** one unmistakable primary action per screen; remove competing primaries, redundant
     entry points and near-duplicate controls.
   - **Memory:** keep reference context visible inline so users do not recall IDs, values or filter
     state across tabs or modals.
   - **Time/attention:** remove blocking spinners on instant/local work, toast spam, unsolicited
     banners/popups and confirmation modals on reversible actions (use instant undo). Keep
     intentional confirmation friction for destructive, financial or irreversible actions.
3. **Defaults and two-layer disclosure.** Replace manual setup knobs and config walls with
   opinionated defaults, auto-detection, pre-filled likely values and remembered last-used choices
   sourced from SSOT. Keep initial views to 4-7 chunks. Demote advanced controls to a single labeled
   second layer (more options, row menu, inspector drawer or linear wizard for genuinely complex
   setup), never deeper than two levels, never burying frequent actions.
4. **Continuity, ergonomics and zero dead ends.**
   - Sync meaningful view state (tab, query, filters, sort, selection) to URL query parameters or
     persistent storage so refresh, back/forward and deep links behave predictably.
   - Add unsaved-change navigation and unload guards, draft preservation where appropriate.
   - Use optimistic updates or immediate localized feedback through controllers with clean rollback.
   - Every screen, completion, empty and error state offers a clear forward or recovery action
     without forcing a reload.
   - Standard keyboard and placement conventions: Enter submits, Esc dismisses, predictable tab
     order, consistent primary/cancel/destructive placement across surfaces.
5. **Complete eight-state and real-data wiring.**
   1. **Canonical eight states:** every interactive control and async view renders default, hover,
      focus-visible, active, disabled, loading, error and success/empty.
   2. **Success/empty:** distinct first-time, zero-match, post-cleared and success messaging, each
      with one direct start/reset/next action; never raw "No data" or blank voids.
   3. **Loading:** structural skeletons and localized pending states with disabled submit locks;
      no empty-state flash before data resolves.
   4. **Partial/scale:** layout and pagination/virtualization/scroll verified for 0, 1, 3 and
      500-1,000+ items.
   5. **Imperfect:** safe truncation/wrapping for long unbroken strings, fallbacks for missing
      avatars/media, graceful null/optional fields, offline/timeout recovery.
   6. **Interactive:** zero dead clicks or placeholder buttons; every control has explicit
      hover/active/disabled/focus-visible behavior.
   7. **Error:** inline plain-language explanation and immediate recovery action (retry, edit,
      undo); never silent failure or raw stack trace.

   *Accessible primitives (non-state rule):* standardize on one accessible primitive library per
   surface; never mix competing primitive libraries on the same surface.

**Exit gates:** all surviving views/routes verified and removed items logged with dead code purged;
measured step/decision reduction for every red route with safety friction preserved; continuity,
unsaved-work guards, <=2-level disclosure and all interaction states (default, hover,
focus-visible, active, disabled, loading, error and success/empty) wired through controllers with
zero MVC violations; boundary + SSOT + goldens + build/typecheck pass; report + checkpoint.

## Stage 4 - Zero-exemption visual overhaul, anti-slop rebuild and copy humanization

**Mission.** Rebuild the visual layer and every user-facing string across all surviving screens,
modals, drawers, empty states and errors, strictly inside Stage-2 views, Stage-3 flows and Stage-1
SSOT tokens. Locked `DESIGN.md` and SSOT tokens override tool defaults; if none are installed,
apply the written rules directly.

**Capability slots (strictly obey slot precedence and cardinality).**

- **Slot A - Primary Visual Authority** (pick exactly 1 highest-ranked installed capability; locked `DESIGN.md` + SSOT tokens override all theme defaults).
- **Slot B - Surgical UI Deslopper** (pick at most 1 aligned to locked `DESIGN.md`; surgical non-destructive correction of generic or sloppy UI; N/A if Slot A alone establishes the direction).
- **Slot C - Conditional Design-to-Code & Bespoke Media** (conditional - load only if needed: design-file to code, iterative design loop, or bespoke generative/editorial hero graphics - never generic gradient blobs; only approved asset primitives from `ASSETS_MANIFEST.md`; otherwise N/A).
- **Slot D - UI Copy & Microcopy Humanization** (pick 1 primary).
- **Disallowed:** micro-motion tuning capabilities (Stage 5) and browser QA harness capabilities (Stage 6).

**Tasks**

1. **Token-only styling.** All colors, fonts, spacing, radii, shadows and z-index values come from
   generated SSOT tokens. Zero hardcoded color/font literals outside canonical or generated token
   files. Preserve and verify all supported themes; do not invent a broken half-theme or regress
   existing light/dark themes.
2. **Anti-slop floor and hierarchy on every surviving view (separate defaults from intentional craft).**
   - Purge unmotivated AI-slop defaults: invented filler KPI card rows, decorative pulsing or green
     status dots, filler subtitles, nested cards, excessive pill badges, unmotivated purple/teal/
     multicolor gradient washes, neon glow, decorative corner L-brackets/viewfinder ticks, empty
     dashed gallery placeholder boxes, unrequested stock or generated media replacing owner assets,
     emoji-as-icons, and fake OS/browser chrome. Intentional typographic or domain choices requested
     by the user or justified in `DESIGN.md` (compact metadata separators, monospace specs/
     timestamps, editorial italic contrast, link arrows, domain HUD indicators, flat surfaces) are
     valid and must not be stripped to silence a heuristic.
   - Enforce one clear reading order (`primary content > secondary metadata > rare utilities`) and
     one visually dominant primary action. Match density to the task: focused canvas for creation,
     scannable rows/tables for data. No cockpit walls or empty hero banners pushing work down.
   - Layout and platform safety: on web use `overflow-x: clip` on root containers (no `100vw` hacks),
     `minmax(0, 1fr)` on image-bearing grid tracks, `overflow-wrap: break-word; min-width: 0` on
     display headings, dynamic viewport height (`dvh`), and protect text over media/canvases with
     multi-stop contrast scrims verified on narrow mobile crops (`390px`). Scope `1280x800` hero +
     CTA above the fold and `1920px` gutter caps to marketing/landing/reading surfaces; operational
     and full-bleed canvas apps may fill the viewport. On native/desktop/mobile/TUI targets apply
     equivalent platform layout, density and focus rules and mark web-only CSS/Open Graph `N/A`.
   - Real content integrity: never invent metrics, testimonials, logo walls or placeholder case
     studies. Use real product UI/data, openly licensed credited media, or honest domain-native
     artifacts when imagery is deferred or forbidden (never unedited raw user assets marked
     inspiration-only).
3. **Polish the canonical eight states** (default, hover, focus-visible, active, disabled, loading,
   error and success/empty): loading uses structural skeletons matching content geometry; error
   sits beside the action; success/empty offers one clear next action; all use semantic SSOT tokens.
4. **Humanize copy and microcopy.** Remove AI-slop SaaS prose (revolutionize, seamless, elevate,
   tapestry, empower, "not just X but Y"), UI narration, filler subtitles and unexplained jargon.
   Make every button, nav item, disclosure trigger, helper, empty state, confirmation and error
   specific, direct and scannable in plain human language.
5. **Wiring parity check.** Reconcile against the `approved_removed` ledger to prove zero unintended
   dropped routes, links, fields, handlers or headings.

**Exit gates:** all surviving views/components verified; zero hardcoded styling literals outside
token sources and zero orphaned legacy CSS; zero anti-slop floor violations with hierarchy/density
verified; wiring parity + boundary + SSOT + goldens + build/typecheck pass; report + checkpoint
(note any documented exceptions; the floor is non-waivable).

## Stage 5 - Design polish, motion physics, product visuals, accessibility and metadata

**Mission.** Add tactile optical craft, compositor-only motion within a strict functional budget,
WCAG 2.1 AA+ accessibility and complete metadata across all views without rewriting layout/theme or
violating MVC/SSOT/UX boundaries. Optional product-still or programmatic-video assets load only when
marketing pages or videos already exist.

**Capability slots (load only resolved Stage 5 matches).**

- **Slot A - Motion & Optical Craft** (pick exactly 1 primary motion/optical-craft capability; conditional view-transition or design-tool motion integration only when relevant).
- **Slot B - Conditional Product Stills & Programmatic Motion Assets** (conditional - load only when marketing pages or programmatic video assets already exist; otherwise N/A).
- **Slot C - Accessibility, Motion Performance & Metadata Gates** (pick exactly 1 primary audit/gate capability plus at most 2 helpers; embedded audit rules if none installed).
- **Slot D - N/A in Stage 5** (no layout, palette, copy rewrite or feature-change capability is loaded).
- **Disallowed:** layout or palette redesign capabilities (Stage 4) and workflow/feature edits (Stage 3).

**Tasks**

1. **Optical and tactile craft.** Concentric radii (`outer = inner + padding`), optical alignment
   for asymmetric icons, minimum 40x40 px (44x44 target) non-overlapping hit areas, balanced heading
   wrapping, pretty wrapping for short body text, tabular numerals in tables/numbers, subtle 1px
   inset outline on edge-bleeding images, layered transparent elevation shadows, never block paste
   in inputs, safe-area-inset handling on fixed chrome, and muted-by-default optional micro-audio
   only where approved.
2. **Compositor-only motion and safe scroll reveals.** Ban `transition: all` and `will-change: all`
   globally, plus blanket static `will-change: transform`. Animate only `transform` and `opacity`
   (never width, height, top, left, margin, padding or large backdrop-blur); drive sliding active
   indicators with `transform: translateX(...) scaleX(...)` on a fixed-width bar and re-measure on
   `document.fonts.ready`. An ancestor `transform` traps `position: fixed` / `sticky` descendants.
   Never gate above-the-fold content behind JS `opacity: 0`; any scroll-reveal
   `IntersectionObserver` must include bottom-scroll and anchor-jump reveal fallbacks so short
   bottom/footer sections never stall invisible. Restrict motion to functional state/feedback
   transitions; interaction feedback <=200ms, exits shorter and quieter than enters, subtle tactile
   press (`scale(0.96)`), pause off-screen loops, enforce `prefers-reduced-motion` everywhere, and
   keep core content visible if motion or JavaScript is unavailable.
3. **Full accessibility.** Instant high-contrast focus-visible rings, semantic landmarks, proper
   heading hierarchy, labels on icon-only buttons, keyboard navigation with focus trap/restoration
   in dialogs/menus/drawers, form autocomplete plus described-by/invalid error links, verified
   contrast across every supported theme, and non-drag alternatives for drag gestures.
4. **Metadata and document hygiene.** Complete title, meta description, canonical URL, social/Open
   Graph tags, favicons, structured data, color-scheme, explicit image dimensions (zero layout
   shift) and clean font loading.

**Exit gates:** zero `transition: all`, `will-change: all`, layout-property animation or decorative
motion spam; automated accessibility audit and full keyboard flow pass on all red routes with zero
critical/serious violations; metadata audit clean on all routes; boundary + SSOT + goldens +
build/typecheck pass; report + checkpoint.

## Stage 6 - Fresh-context QA, user-journey friction audit, security, parity, fuzz and final proof

**Mission.** Independently attack and verify the whole application from fresh context with zero
author bias. Boot the real production/preview build and traverse every red route as both first-time
and repeat user. Fix root causes and re-run the full suite.

**Capability slots (fresh-context QA and CLI-only scanners).**

- **Slot A - Visual, Wiring & Slop Gates** (pick exactly 1 primary fresh-context visual/slop gate capability; CLI-only scanner helpers allowed).
- **Slot B - Headless Browser, Exploratory QA & Interaction Probes** (pick at most 1 primary headless interaction/exploratory QA capability; conditional visual-loop tooling only when locally available; embedded checks if none).
- **Slot C - Prose / UI Copy Verification** (pick at most 1 copy-review capability; embedded copy-quality rules if none installed).
- **Slot D - N/A in Stage 6** (no redesign, feature, motion or copy-editing capability runs in the verifier stage; defects route back to the owning stage).
- **Disallowed:** any redesign, feature, motion or copy-editing capability; verification uses read-only gates/tests, fresh-context QA probes and red-route friction checks.

**Tasks**

1. **Live user-facing red-route verification.** Verify sensible defaults work immediately, two-layer
   disclosure has clear scent, URL/filter/tab continuity survives hard refresh and back/forward,
   unsaved-work guards work, double-submit cannot duplicate mutations, intentional safety friction
   fires on destructive actions, reversible actions undo cleanly, and zero dead ends remain.
2. **Automated verification matrix.**
   - Golden/parity tests: core behavior matches or improves baseline, explicitly reconciling every
     `approved_removed` item.
   - Boundary, SSOT and hygiene gates: static import/cycle check, SSOT codegen drift check (zero
     diff after regeneration), dead-code/unused-export check, debug-log and swallowed-catch check,
     anti-suppression scan.
   - Eight-state and real-data stress: canonical states default, hover, focus-visible, active,
     disabled, loading (skeletons, no empty flash, submit locked), error (forced timeout/500/
     offline/validation recovery without reload) and success/empty (first-time, zero-match,
     cleared, next-step handoff); plus partial (1, 3, 500-1,000+ items), imperfect (long strings,
     broken images, null fields, narrow viewports) and interactive (click/press/hover/focus/
     keyboard).
   - Security and production seams: XSS/HTML injection defenses, redirect/URL validation,
     safe-path traversal containment, schema/oversized input rejection, server-side auth/permission
     enforcement, zero client-bundle secret leaks and zero unsafe sinks (unescaped HTML injection,
     shell injection in adapters).
   - Fuzz/property tests on pure models, parsers, validators, reducers and transforms with empty,
     huge, NaN/Infinity, Unicode/RTL, malformed payloads and rapid repeated intents.
   - End-to-end smoke on the built app (raise embedded local-server listen backlog above low
     defaults like `5` to prevent concurrent-fetch flakes; run Chromium, Firefox and WebKit plus HTML
     validation where available): zero uncaught console/page errors and zero failed critical
     requests.
3. **Rendered multi-viewport visual, static-triage and copy verification.** Capture every supported
   theme across the target platform's viewport classes (on web: 360, 390, 430, 768, 1024, 1280,
   1440, 1920 px). Verify zero horizontal overflow, zero clipped/overlapping text, legible scrims
   over bright canvas/image crops on narrow viewports, bottom/footer scroll reveals fully visible
   after scrolling to document end and anchor jumps, above-the-fold layout fit for the surface type,
   WCAG contrast and reduced-motion behavior. Treat static anti-slop/style regex linter hits as
   triage leads, not automatic proof: classify each hit against rendered DOM, computed styles and
   screenshots as a real defect or documented waiver (never silently ignore a FAIL, and never break
   intentional user-chosen craft to silence a heuristic). Run a copy-quality check on all
   user-facing strings.
4. **Capped remediation loop.** Fix root causes, respecting all laws, and re-run the entire suite
   (including boundary, SSOT and goldens). Cap at three remediation cycles per failure class in
   stage QA (post-plan conformance loops below allow up to five). Report genuinely
   external/hardware/licence blocks honestly.
5. **Cleanup and five-section final report:**
   1. Before/after friction and subtraction: purpose, cut/merged items, red-route deltas, defaults,
      disclosure, continuity and remaining trade-offs.
   2. Architecture, MVC, DRY, production seams and SSOT summary with boundary and drift outputs.
   3. Visual, motion, accessibility and copy summary: resolved capabilities, wiring/rendered
      results, eight-state coverage, accessibility/metadata status, copy score, any documented
      exceptions.
   4. Verified matrix: exact commands and pass/fail counts by category.
   5. Hardware-, licence- or environment-blocked items with exact local verification commands.

## Plan-conformance verification loop

After the fresh-context QA stage, any owner-directed plan (for example a `frontend-planner` plan)
must pass a conformance audit before work is called done:

1. The planner reads the governing playbook whole end to end first, maps every task to the
   playbook's stages and slots, and returns a section-by-section coverage log (applied task ids or
   N/A with reason) plus the conformance checklist.
2. A fresh-context verifier reads the whole plan and the whole governing playbook, builds a
   checklist of every task, acceptance criterion, contract field, stage exit gate and applicable
   law, inspects the real diff, runs the real gates/tests (read-only; quote exact commands and
   exit codes), and scans for gaps, bugs, stubs, placeholders, suppressions, weakened tests and
   skipped gates.
3. It returns strict `VERDICT: PASS | FAIL`, coverage, `file:line` defects and a remediation
   packet. On FAIL the implementer fixes every blocking defect inside plan and playbook rules and
   a NEW fresh-context verifier re-audits. Loop until PASS, capped at five remediation cycles per
   failure class, then report Blocked honestly with exact commands. Never claim done on partial.

## Capability selection reference for teams that install optional packs

Only locally installed, approved capabilities may run. Do not install new skills, packages or
browsers during an overhaul without explicit approval. Resolve each stage slot to at most one
primary plus at most two helpers, record the mapping before Stage 1, and fall back to the written
rules here when a slot is empty. Useful capability categories include: architecture/import-graph
audit; design-memory extraction; baseline anti-slop and wiring snapshot; accessible component
primitives; motion and optical-craft review; copy humanization; headless browser interaction probes;
and rendered visual comparison. None is mandatory.
