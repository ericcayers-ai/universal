# DESIGN.md: locked visual contract for {{project_name}}

**Status:** scaffolded {{date}}. Replace with the committed visual direction before building UI.

## Direction

- Product and audience:
- One signature element:
- Rejected generic defaults:
- Single committed visual direction:
- Identity card: palette roles, typography, layout archetype, signature motif, motion stance, copy voice
- Divergence record: candidate directions considered (spanning >= 4 visual movements when
  diverging from prior work), scores, rejected options and swap-test result against the
  cross-project identity ledger when present (or `ledger: absent` + owner follow-up)

## Typography

- Display:
- Body:
- Monospace / numerals:
- Scale source: canonical token file

## Tokens, spacing and motion

- Color roles across themes (never raw black/white as palette):
- Spacing rhythm:
- Radii and shadows:
- Fixed z-index scale:
- Motion durations and easings:
- Canonical token source and generated outputs:

## Layout shell and states

- Surface classification (`persuade`, `operate`, `read`, `experience`) and target platform (web /
  desktop / mobile / TUI):
- Primary surfaces and reading order:
- Eight states: default, hover, focus-visible, active, disabled, loading, error and success/empty
- Breakpoints / window classes (web default: 360, 390, 430, 768, 1024, 1280, 1440, 1920 px; native/TUI equivalents otherwise):
- Above-the-fold framing (hero + action for marketing/landing; active workspace/artifact for operational/canvas apps):

## Accessibility and input rules

- WCAG target (2.1 AA+):
- Keyboard order, focus trap/restore, Escape and Enter conventions:
- Contrast verification across themes:
- Reduced-motion alternative:

## Negative constraints

Ban unmotivated AI-slop defaults: generic purple-indigo gradient washes, decorative pulsing dots,
corner L-brackets/viewfinder ticks on decorative frames, empty dashed placeholder gallery boxes,
unrequested stock or generated media replacing owner assets (or unedited raw assets marked
inspiration-only), filler KPI rows, nested cards, unstyled emoji icons, fake browser chrome,
invented metrics/testimonials, and unapproved packages. Intentional typographic or domain choices
recorded in this document are allowed.

## Verification

- Visual captures: platform viewport classes, themes and narrow-mobile scrim legibility checks
- Accessibility, keyboard checks and bottom-scroll/anchor reveal visibility
- Static anti-slop linter triage (distinguishing real defects from documented waivers)
- Wiring parity against removed/replaced items recorded in `tasks/NOW.md`
