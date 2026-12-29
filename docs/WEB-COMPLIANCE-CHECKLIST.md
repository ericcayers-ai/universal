# Public Website Compliance, Security and Launch Checklist

Generalized owner-facing checklist for launching public websites, portfolios, documentation hubs
and static/edge-hosted web apps.

> **Disclaimer:** This checklist is informational engineering guidance, not formal legal advice.
> Consult a qualified legal professional for jurisdiction-specific obligations (for example NZ
> Privacy Act, GDPR, CCPA/CPRA, consumer guarantees or sector regulations).

## 1. Privacy and data disclosures

- Publish a visible **Privacy Policy** (linked from the footer) describing what data is collected,
  why, where it is stored, how long it is kept, and how a visitor can request access, correction or
  deletion. If a site uses zero accounts, forms, cookies, analytics or local storage, state that
  explicitly (including ordinary host access logs and `mailto:` or external-link boundaries).
- Gate non-essential cookies, ad pixels, session replay and third-party embeds behind prior
  consent where required. Disclose third-party scripts and APIs honestly.
- Publish Terms / Disclosures (and refund, cancellation or shipping details before checkout when
  selling goods or subscriptions). Never invent metrics, reviews or endorsements.

## 2. Accessibility baseline (WCAG 2.2 AA+)

- Provide a skip-to-content link, semantic landmarks (`header`, `nav`, `main`, `footer`), one
  `<h1>` per view and logical heading order.
- Ensure keyboard reachability, visible high-contrast `:focus-visible` rings, `Esc`/backdrop close
  with **focus trap and focus restore** on `<dialog>`/modals/drawers, and clear labels on all
  inputs and icon-only controls (`aria-label`, `aria-describedby`, `aria-invalid`).
- **Modern native `<dialog>` ergonomics:** add `closedby="any"` paired with a feature-detected
  backdrop-click fallback for engines without `closedBy` support; use pure-CSS scroll containment
  (`dialog:modal { overscroll-behavior: contain }` and `dialog::backdrop { overflow: hidden;
  overscroll-behavior: contain }`) instead of mutating root `html`/`body` `overflow: hidden`
  (which removes the scrollbar and causes horizontal layout shift).
- **Accessible post-interaction form validation:** start fields at `aria-invalid="false"` so empty
  required fields are not announced as errors on page load; sync `aria-invalid="true"` and dynamic
  `aria-describedby` error links only after user interaction or submit (`:user-invalid` + blur/input
  listeners); keep input `font-size >= 16px` (`1rem`) to prevent iOS focus zoom and disable
  `spellcheck` on emails/usernames.
- Verify contrast (`>= 4.5:1` body, `>= 3:1` large text/UI — including badges inside light-surface
  dialogs on dark-mode sites), readable `text-underline-offset`, alt text on meaningful images, and
  a linked **Accessibility Statement** kept in sync with the live site's actual features.
- Honor `prefers-reduced-motion: reduce` and keep core content visible if motion or scripts fail.

## 3. Security headers and static-host hygiene

- Set strict response headers at the host/edge (for example via `_headers` or platform config on
  static/edge hosts):
  - `Content-Security-Policy` (restrict `default-src 'self'`; set `connect-src 'none'` and
    `form-action 'none'` on purely static sites with no API/form submissions).
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`)
  - `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin` and
    `X-Permitted-Cross-Domain-Policies: none` (where third-party cross-origin embeds are not needed).
  - `Permissions-Policy` denying unused browser APIs (camera, microphone, geolocation, payment).
  - `Strict-Transport-Security` when serving exclusively over HTTPS.
  - `X-Robots-Tag: noindex, nofollow` on staging/preview or private routes.
- **Self-hosted webfonts & zero-CDN discipline:** bundle `.woff2` fonts (including display or
  handwriting accents) locally with `font-display: swap` and `<link rel="preload">` so strict
  `font-src 'self'` and `connect-src 'none'` policies hold with zero third-party network calls.
- **Case-sensitive POSIX asset paths:** Linux and edge hosts are case-sensitive and reject Windows
  backslashes (`\`). Automate a pre-ship check confirming every referenced asset path uses `/` and
  matches the exact filename casing on disk.
- **Root-relative paths on `404.html`:** use root-relative URLs (`/styles.css`, `/assets/...`, `/`)
  in custom `404.html` pages so nested missing routes still load stylesheets, fonts and home links.
- **Verify observed live headers and edge behavior:** inspect real deployed response headers and
  network requests (not only origin config). Hosts/CDNs can inject sampled
  `Content-Security-Policy-Report-Only` headers, monitoring scripts or reporting endpoints that
  origin code cannot remove — either disable them in host settings or disclose them accurately in
  the Privacy Policy.
- **Domain-level redirects (`www` to apex):** configure hostname redirects as edge/DNS redirect
  rules; static path-based `_redirects` files typically do not handle domain-level redirects.
- **Cross-browser and HTML validation:** run an HTML validator across every shipped page (catching
  unclosed tags, missing `alt`, or invalid nesting) and smoke interactive views (including
  WebGL/canvas and CSP behavior) in Chromium, Firefox and WebKit where available.
- Prefer safe DOM APIs (`textContent`, `createElement`, `append`) over `innerHTML` for dynamic
  content or text spans.
- Provide a custom `404.html`. On private drafts/staging previews add
  `<meta name="robots" content="noindex, nofollow" />` and `robots.txt` (`Disallow: /`); switch to
  indexable `robots.txt`, `sitemap.xml` and canonical/OG metadata only at public launch.
- Keep internal briefs, content inventories, raw drafts and secrets **gitignored and outside the
  deployed tree**; verify with `git ls-files` and `git status` before pushing.

## 4. Focused IA, restraint and showcase galleries

- Keep top-level navigation strictly to the sections the user asked for; avoid unrequested tabs,
  sliders, telemetry clocks, rotating ornamental icons or analytics/colour-study widgets.
- When live screenshots or finished media are not ready (or raw user media is marked inspiration
  only), render honest **coded UI mockup plates** or clean domain-native artifacts with an
  accessible spotlight `<dialog>` (`Esc`/backdrop close, Previous/Next, focus restore) instead of
  empty dashed placeholder boxes or unrequested stock photos.
- Keep copy direct, human and natural to the owner's voice (cut filler subtitles and AI buzzwords).
- On static/edge deployments connected via Git, keep paths relative, avoid server-only runtime
  assumptions and keep deployment config minimal and declarative.
- **Local media prep, watermarking and deploy exclusion:** before uploading original photos, run a
  local script that samples corner luminance for subtle readable watermarks, strips GPS and camera
  EXIF metadata, exports responsive formats (for example WebP) with a `manifest.json`, keeps raw
  originals gitignored, and excludes local prep scripts via the host's ignore file (for example
  `.assetsignore`).
- **Free-vs-gated reference boundary:** when studying public showcase or template sites for layout
  mechanics, font pairings or animation timings, inspect only publicly accessible material. Skip
  login- or payment-gated source and never redistribute paid template code.
