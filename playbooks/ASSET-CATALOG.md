# Visual, graphics, component, media and agent-tool asset catalog

A vendor-neutral reference for choosing a small, cohesive subset of approved assets during Stage 0
or Stage 1 of a frontend overhaul. Record the selected subset in the repository's
`ASSETS_MANIFEST.md`; pass only that subset to later stages. Never dump the whole catalog into a
stage brief, never install an asset without approval, and never invent fake metrics, testimonials,
logo walls, lorem ipsum or placeholder case studies.

AI agents default to bland, sterile frontends when building from memory without concrete visual
assets, layout references or visual inspection loops. This catalog replaces tool names with
capability categories, selection criteria and quality rules.

## The three-file anti-slop contract

1. **`DESIGN.md`** - aesthetic direction, color tokens (never raw black/white as the palette), font
   pairings, spacing rhythm, surface recipe and motion budget.
2. **`ASSETS_MANIFEST.md`** - exact pre-installed or approved libraries, icon sets, shaders, 3D
   assets, media sources, chart libraries, animation packages and external tool servers authorized
   for use.
3. **Explicit negative constraints** in agent instructions - ban generic purple-indigo gradients,
   symmetric three-column icon-in-circle feature grids, default neutral sans stacks without
   hierarchy, unstyled emoji bullets, fake browser chrome, lorem ipsum and skipping a final visual
   screenshot critique.

## 1. Style blueprints, design tokens, color engines and aesthetic frameworks

- **Machine-readable style blueprints:** extract or reference design-system specs describing color
  roles, type, spacing, surfaces and component recipes; use them as evidence, not as templates to
  clone blindly.
- **Token compilers and theme generators:** tools that compile canonical token JSON into CSS custom
  properties, theme blocks and typed bindings; interactive theme editors for exploring palettes;
  semantic component-library theme presets. Output must always be generated from the repository's
  SSOT, never hand-patched in two places.
- **Perceptual color systems:** semantic/tonal palettes or 12-step scales where lower steps are
  backgrounds, mid steps interactive surfaces/borders, and high-contrast steps accessible text in
  light/dark modes. Use OKLCH or equivalent perceptual math; verify contrast for every theme.
- **Distinct aesthetic directions (choose one, do not mix):** sci-fi/HUD with chamfered frames and
  restrained synthesized audio; retro desktop with beveled window chrome; hand-drawn/editorial with
  sketch strokes and book-grade sidenotes; brutalist/neobrutalist with hard offsets and typographic
  scale; quiet utilitarian product UI with dense tables and subtle surfaces. Match the direction to
  the product's subject and audience.
- **Visual reference libraries:** capture real product flows, marketing layouts, navigation and
  footer patterns, component galleries and button/loaders collections as visual references. Use
  them for calibration only; do not copy protected assets.

## 2. Typography, variable fonts and kinetic text

- Choose deliberate families for display, body and monospace roles that suit the subject.
  Platform-native system fonts are valid for zero-payload or OS-native apps; otherwise prefer
  open-licence variable fonts with optical size or weight axes and verify licence and subsetting.
- Bundle fonts locally through a package manager or self-hosted files so builds do not depend on
  third-party CDNs and do not shift layout on load; declare fallbacks and font-display carefully.
- Generate fluid type and spacing scales with CSS `clamp()` from canonical tokens.
- For kinetic or split text, use a dedicated split-text utility or signed-distance-field text in
  WebGL only when motion is functional and reduced-motion is honored.
- Verify final rendered reading measure (roughly 45-75 characters), line height, heading wrapping
  and tabular numerals in tables/numbers.

## 3. Component registries, block libraries and starters

Select a stack that matches the repository and one accessible primitive base. Never mix competing
primitive libraries on the same surface.

- **Styled registries and micro-interaction blocks** for inputs, command bars, pricing sections,
  cards, bento grids, animated backgrounds, marquees and restrained product animations.
- **Full page/section block kits** for navbars, marketing sections, auth flows, dashboards and
  e-commerce grids when speed matters more than bespoke composition.
- **Agent/chat UI kits** for streaming conversations, tool-call cards, artifact split panes and
  generative widgets.
- **Unstyled headless primitives** with accessible state machines (dialogs, comboboxes, popovers,
  menus, drawers) for bespoke visual layers. Standardize on one library.
- **Framework-specific registries** (component libraries for the detected framework, reactive
  zero-runtime kits, server-rendered/static site kits) chosen only when the stack matches.
- **Plain HTML/web-component kits** for framework-agnostic or server-rendered apps.
- **Full starters/templates** only when architecture, routing and layout are appropriate; fork and
  strip rather than carrying unused pages.

## 4. Generative graphics, shaders and 2D canvas

- **Drop-in GPU shaders and animated gradients:** prop-driven canvas shaders for mesh gradients,
  grain gradients, liquid metal, metaballs, noise, god rays and Voronoi; visual shader studios with
  small runtimes; lightweight interactive mesh-gradient canvases. Use only if they serve the
  product's visual direction; avoid generic gradient washes.
- **Shader toolkits:** modular shader libraries for noise, dithering, lighting, signed-distance
  shapes, blur and color grading; WebGL/WebGPU frameworks for scene graphs; tools that map HTML
  media planes for scroll-reactive distortion.
- **2D creative canvas:** procedural hand-drawn/sketchy ink renderers; animated rough-notation
  highlights over live text; 2D WebGL renderers with bloom, CRT, ASCII, glitch and displacement
  filters; creative coding canvases; 2D physics engines for drag, collisions and stickers.
- **Particles, globes and fluids:** lightweight dotted/interactive globes, particle systems,
  confetti and interactive Navier-Stokes fluid cursor trails, used sparingly with reduced-motion
  and performance fallbacks.

## 5. Textures, surface tactility, patterns and CSS techniques

- **Procedural SVG generators:** film grain/noise, organic blur blobs, fluid gradients, vector
  scribbles, geometric grids, waveform lines, waves, peaks, meshes and symbol scatters. Prefer
  inline SVG so assets stay small and themeable.
- **Inline SVG filters:** fractal-noise grain at 2-5% opacity with overlay blending; frosted glass
  via blur + displacement map + subtle specular border; gooey/metaball shapes via blur + contrast
  alpha; zero external image needed.
- **Depth and masks:** multi-layered color-tinted shadows; radial/linear CSS mask fades on dot or
  grid patterns; generative CSS grid patterns as a web component.
- **Discipline:** texture supports hierarchy, never replaces it; check contrast and visual noise at
  100% zoom.

## 6. 3D web, spatial graphics and open 3D assets

- **Declarative 3D scene layers** (for example scene-graph ecosystems with helpers for refraction,
  studio environments, contact shadows, floating/sparkle effects, 3D text and ASCII rendering) and
  post-processing passes (bloom, chromatic aberration, halftone, dithering, pixelation, tilt-shift,
  vignette).
- **Physics and keyframe tooling** for 3D interaction and visual timelines when the experience
  needs it.
- **Gaussian splatting and drop-in viewers:** splat renderers/engines and single-component model
  viewers with lighting, auto-rotate and mobile AR for `.glb`/`.gltf`.
- **CC0/open assets:** HDRI lighting, PBR textures, models, matcaps, low-poly and rigged packs.
  Record licence and attribution in `ASSETS_MANIFEST.md`; verify each asset's terms before use.
- **Discipline:** 3D must improve comprehension or identity; provide fallback for low-power devices
  and reduced-motion users.

## 7. Motion choreography, scroll engines, app primitives and UI sound

- **Animation engines:** timeline/scroll/FLIP/morph/draw-path libraries; spring-physics libraries
  with shared-layout transitions; lightweight tweening; auto-animation for lists; native browser
  view transitions and CSS scroll-driven timelines.
- **Scroll and 3D hover utilities** only when they do not break keyboard, touch or reduced-motion
  behavior.
- **App primitives:** spring-physics mobile drawers, stacking toasts, command menus, carousels,
  drag-and-drop kits. Prefer the repository's existing accessible primitives first.
- **UI sound:** subtle 20ms click/hover/toggle ticks through Web Audio, muted by default, with a
  visible mute toggle. Never autoplay sound.
- **Motion budget:** functional state/feedback only; transform and opacity only; interaction
  feedback <=200ms; exits quieter than enters.

## 8. Icons, illustrations, 3D packs and media

- **Unified icon engines and distinct sets:** choose one consistent set and weight (duotone, filled,
  outline) matched to `DESIGN.md`; avoid default generic icon sets and never invent raw SVG icons
  ad hoc. For brand/logo marks, use a consistent logo source with licence records.
- **Animated icons and interactive vectors:** motion-animated icons, Lottie micro-animations and
  state-machine interactive characters; keep them optional and pause off-screen.
- **Editorial and vector illustrations:** open illustration libraries for empty/error/onboarding
  states, with licence review; prefer bespoke art direction over random mix-and-match styles.
- **3D icon/emoji packs and deterministic avatars:** clay/color/metallic icon packs; deterministic
  SVG avatar generators for user placeholders; never use unstyled emoji as UI icons.
- **Art-directed photography, looping video and open-access archives:** record licence and
  attribution, optimize formats/sizes, provide dimensions to prevent layout shift, and use
  credited public-domain archival collections when relevant.

## 9. Data visualization, node graphs, maps and audio visualizers

- **Charts and dashboards:** choose a library that fits the framework and token system; support
  accessible descriptions, keyboard inspection, responsive resizing, empty/partial/error states and
  tabular alternatives. Avoid default chart clichés and decorative chartjunk.
- **Node canvases and diagrams:** flow/graph editors, whiteboard canvases and text-to-diagram
  engines for node-based tools; ensure accessible keyboard paths and save/load reliability.
- **Maps and geospatial:** vector map renderers, tile sources, overlay/deck layers and simple
  regional maps with attribution and performance budgets.
- **Audio/signal visualizers:** waveforms, regions, spectrograms and real-time spectrum displays
  with reduced-motion options.

## 10. On-demand asset generation and video-as-code

- **Generated vector/illustration assets** from approved generation services or local pipelines,
  with brand-consistent styles and explicit licence/usage records.
- **Image generation and background removal** for hero imagery, tileable textures and transparent
  cutouts; review provenance, licence and quality; never use fake metrics or fake case studies.
- **Vector processing CLI tools:** raster-to-SVG tracing, SVG optimization and SVG-to-typed-component
  conversion; commit only optimized, licensed output.
- **Programmatic motion graphics/video loops** written as code for product demos and hero loops,
  with deterministic render commands and fallbacks.

## 11. Agent infrastructure, visual loops and guardrails

- **Design and component tool servers:** external tool servers for component registries, shaders,
  icon search, design-file variables/code connect, 3D mesh generation and live layout/token
  extraction. Pin versions, record exact startup commands, and show them to the user for consent.
- **Automated visual inspection loop (render -> inspect -> fix):**
  - boot the dev/preview server and inspect accessibility snapshots;
  - capture desktop (for example 1440x900) and mobile (for example 390x844) screenshots; also test
    hover/open states;
  - inspect computed styles, overflow/clipping, font loading, console errors and basic
    performance/accessibility audits;
  - isolate hero/card components for focused iteration, run automated WCAG checks and pixel-diff
    against the previous accepted capture;
  - iterate until captures and checks match `DESIGN.md`, then stop. Treat static anti-slop regex
    hits as triage leads verified against rendered DOM/screenshots, ensure SVG `viewBox`/stroke
    padding and light/dark visibility, protect text over imagery/canvases with multi-stop scrims
    checked on narrow mobile crops (`390px`), and respect `FORBIDDEN by brief` media constraints
    (never substitute unrequested stock photos or embed unedited raw assets marked inspiration-only).
- **Asset manifest rule:** only servers and packages listed in `ASSETS_MANIFEST.md` may be loaded.
  Never install new packages, skills, browsers or tools during an overhaul without approval. Record
  unresolved or blocked checks honestly.

## Selection worksheet (Stage 0/1)

| Role | Approved asset / capability | Licence / source record | Why this direction fits | Used in stages |
|---|---|---|---|---|
| Display type | | | | |
| Body/mono type | | | | |
| Icon set | | | | |
| Primary visual authority | | | | |
| Surface/texture recipe | _(optional; `flat` or `N/A` valid)_ | | | |
| Motion primitive | | | | |
| Chart/data-viz | _(optional; `N/A` valid)_ | | | |
| Photography/illustration | _(optional; `FORBIDDEN by brief` if declined)_ | | | |
| External tool servers | | | | |

Keep the table short: one primary per role, at most two helpers, and no entry that has not been
verified as installed, licensed and permitted.
