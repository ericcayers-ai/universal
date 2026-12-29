# Mobile, Touch and Media Ergonomics Guide

Generalized rules for native mobile, tablet, desktop-touch and color-critical media-editing
interfaces. Applies alongside `playbooks/FRONTEND-OVERHAUL.md` when a product targets touch
devices, live canvases, photo/video/audio editors or data-overlay viewports.

## 1. Visual calm and anti-clutter budget

Dense text, stacked hint sentences, badge clusters and overcrowded toolbars read as generic
machine-generated UI even when colors and spacing are clean.

- Keep toolbar, dock, tab, menu, preset and action labels to **1–2 plain words** (or icon +
  accessible label). Strip explanatory prose inside menus and preset pickers, not just toolbars.
- Put secondary explanations, presets and advanced parameters behind **progressive disclosure**
  (contextual sub-rows, inspector sheets, popovers or dialogs) rather than inline paragraphs.
- **Brand-first continuity on redesigns:** when an app already has a logo, icon palette, wordmark
  or bundled open-licence fonts, pull those real assets in first so the redesigned UI feels native
  to the product rather than looking like a generic theme or a clone of a competitor.
- Reserve the primary canvas or workspace for the user's artifact. Keep chrome quiet and thin.
- Avoid placing duplicate status pills, FPS/timing readouts and helper prose over the same edge.

## 2. Touch navigation and spacing rhythm

- **Compact bottom dock:** keep primary workflow groups to **5–6 visible icon-first items** ordered
  left to right to match the real task sequence. Give icons **generous vertical padding** so the
  dock breathes, and fit all items on narrow mobile widths (`360–411 dp` / `pt`) without clipping
  or forcing a horizontal text-scrolling strip.
- **Hit areas:** minimum **48×48 dp** on Android (44×44 pt on iOS, 40–44 px minimum on pointer web)
  for every borderless icon button, with clear spacing (`>=16 dp` between unrelated groups) so
  neighboring actions do not crowd.
- **Consistent spacing grid:** choose one modular scale (for example `4 / 8 / 12 / 16 / 24`) and
  one compact type scale with tabular numerals (`tabular-nums`) for every live readout, counter,
  percentage and coordinate.
- **Separate legend rows on live overlays:** put histogram, waveform or chart labels (`RGB`, axis
  units, mode names) in a dedicated header row above the plotted data so spikes never collide with
  text.

## 3. Media canvases, overlays and sliders

- **Neutral-achromatic framing:** on color-critical photo, video, grading or illustration editors,
  keep surrounding backdrops neutral achromatic charcoal/grey so UI chrome does not introduce
  simultaneous-contrast color casts into perception of the work.
- **Exact presented-bounds clipping:** clip split-compare wipe lines, crop handles, masks and
  annotations strictly to the media's **actual rendered rectangle** inside letterboxed containers.
  Never draw dividers across letterbox bars or strike through floating timing/status pills.
- **Thumb-clearance slider readouts:** while dragging a fine control on touchscreens, render the
  snapped numeric value in a transient pill above the active thumb so the finger does not cover it.
- **Direct canvas gestures:** pair visible controls with predictable gestures: press-and-hold for
  instant before/original comparison (with a transient status pill), single tap to toggle
  chrome-free immersive preview, and double tap for quick zoom toggle.

## 4. Schema parity and reference-first verification

- **Backend-to-frontend schema round-trip tests:** never assume nested arrays, tuples or object
  shapes match a UI parser. Add at least one unit test feeding real serialized backend output into
  the frontend parser so mismatched shapes fail CI instead of silently rendering flat curves or
  zeroed values.
- **Reference-first visual comparison:** collect public reference screenshots of comparable shipped
  products before tuning final proportions, dock balance, type hierarchy and margins. Capture
  every primary tab, overlay and immersive state on the target device and compare side by side.
- **Honest performance reporting:** measure cold launch, memory footprint (for example PSS/RSS),
  tile/frame counts and throughput on constrained real hardware. Explicitly separate ported,
  verified capabilities from uncalibrated or excluded ones.

## 5. Safe live-device debugging and teardown

- **Preflight first:** inspect battery level, charge rate, temperature, free storage, available RAM
  and **signing-key compatibility** before installing builds or running heavy benchmarks. When an
  existing release install uses a different signature, ask the user before uninstalling (or use a
  separate debug application-id suffix so existing app data stays intact).
- **Zero wildcard deletes in shared user folders:** never run broad globs such as
  `rm -rf <shared-media-dir>/*.jpg` on a connected device or desktop user directory. Record the
  exact filenames created by the test run and delete only those exact paths.
- **Short benchmark cleanup:** stop temporary exports/captures once the measured counter is
  recorded when device storage is tight.

## 6. Interactive web canvases, physics and dual-mode ergonomics

- **Hidden-stage initialization & idle `rAF` pausing:** never seed particle, graph or optical
  coordinates while a container is hidden (`display: none` / `0×0` rect). Guard `resize()` on
  `offsetParent` and non-zero bounds, defer initial placement until visible, and pause
  `requestAnimationFrame` loops whenever a canvas is hidden, off-screen (`IntersectionObserver`),
  or `document.hidden` is true.
- **Mobile canvas & procedural-shader scaling:** on narrow viewports (`< 768px`), cap
  `devicePixelRatio` to `1.25`, reduce per-frame procedural geometry/segment counts (for example
  single-order diffraction passes and fewer angular segments), and throttle redraw cadence to keep
  touch scrolling smooth without thermal throttling.
- **Graceful mobile degradation for desktop optical/3D mosaics:** when a desktop surface relies on
  clipped polygons, hover-driven 3D tilt or multi-column optical benches, switch below `760px` to
  a touch-friendly auto-height vertical card stack with full readable copy (and rectangular canvas
  window fallbacks) instead of shrinking desktop polygons into cramped slivers.
- **Dual-mode (minimal vs. expressive) parity:** when offering a calm default mode alongside a rich
  interactive mode, preserve lightweight typographic/scroll-reveal motion and full feature parity
  (such as collection filtering, lightboxes and horizontal inertia scrolling) in the minimal mode;
  reserve heavy 3D, physics and center-item dock magnification for the expressive mode, and make
  the mode switch visually self-evident without explanatory prose.
- **3D tabletop stacking & friction physics:** on tilted 3D desk/tabletop surfaces, apply gravity
  along the surface-normal (`Z`) axis onto the table (and onto overlapping lower-order items via
  layered `z`-elevation) with strong tabletop friction and velocity sleep thresholds, rather than
  continuous `Y`-axis gravity that slides every item into the bottom edge.
- **Horizontal galleries with inertia:** support pointer-drag with exponential velocity inertia,
  wheel-to-horizontal mapping, keyboard arrow scrolling and subtle edge-fade `mask-image` cues;
  gate fine hover tilt behind `pointerType === 'mouse'` and `@media (hover: hover)`.

