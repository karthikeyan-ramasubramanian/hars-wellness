# Design system

**Direction:** calm, premium and trustworthy, like a well-run clinic with good light.
- Warm ivory surfaces, deep teal ink, and the olive and leaf greens of the logo.
- One restrained glass effect: the sticky header, the mobile action bar, and the clinic-details panel on Home.
- No carousels, popups, preloaders, scroll-jacking, stock photos or AI imagery.

Content comes first: what the service is, its honest limits, and how to get in touch.

**Source:** `src/styles/01-tokens.css` → `06-content.css`. The build concatenates, minifies and fingerprints them into one stylesheet: **52 KB, 10 KB gzipped**.

## 1. Colour

| Token | Value | Use |
|---|---|---|
| `--ivory` | `#faf7f0` | Page background |
| `--sand` / `--sand-2` | `#f2ece0` / `#e9e1d2` | Alternating sections, quiet panels |
| `--white` | `#ffffff` | Cards, form fields |
| `--sage-50…300` | `#f4f6ef` … `#c3d2b0` | Tints for notices, lists, key-point boxes |
| `--ink` | `#16393a` | Body text, headings |
| `--ink-2` | `#33504f` | Secondary text |
| `--muted` | `#55696a` | Captions, meta |
| `--olive-700` | `#4a6527` | Links, eyebrows, primary buttons |
| `--olive-600` | `#5f7d34` | Logo olive: large text and graphics only |
| `--leaf-500` | `#93b03e` | Logo leaf: decoration; text only on dark teal |
| `--lime-400` | `#d3df20` | Logo lime: decoration; hover and focus accents on dark teal |
| `--teal-900` | `#0f3132` | Footer, dark bands |
| `--danger` / `--success` / `--notice` (+ `-bg`) | `#9b2c1f` / `#2f5e1e` / `#6b4e00` | Form errors, success state, "to confirm" notes |

**Contrast** (WCAG 2.x relative luminance, computed 18 Dec 2026; AA requires 4.5:1 for normal text and 3:1 for large text and graphics):

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| ink on ivory | 11.68:1 | | white on olive-700 (primary button) | 6.60:1 |
| ink on white | 12.50:1 | | ivory on teal-900 | 13.04:1 |
| ink on sand | 10.62:1 | | footer text `#dfe8e3` on teal-900 | 11.15:1 |
| ink-2 on ivory | 8.17:1 | | footer labels `#a9bdb5` on teal-900 | 7.06:1 |
| muted on ivory | 5.43:1 | | leaf-500 footer headings on teal-900 | 5.66:1 |
| muted on sand | 4.94:1 | | danger on danger-bg | 6.63:1 |
| olive-700 on ivory | 6.17:1 | | success on success-bg | 6.87:1 |
| olive-700 on sand | 5.61:1 | | notice on notice-bg | 6.98:1 |
| olive-600 on ivory | 4.39:1 (large text and graphics only) | | leaf-500 on ivory | 2.30:1 (**decoration only**, never text) |

axe-core found **0 colour-contrast violations** on all 22 pages at 390 and 1440 px.

## 2. Typography

- **Figtree** (variable, weights 300–800, 20 KB) for body and UI. **Newsreader 500** (24 KB) for headings and the display line. Both are self-hosted WOFF2 (Latin subset, SIL OFL licences in `assets/fonts/`) with `font-display: swap`.
- **Metric-adjusted fallbacks** (`size-adjust`, `ascent-override`) for Arial and Georgia keep layout shift at 0 while the fonts load. Lab CLS is 0.
- **Fluid scale:** `--step--2` … `--step-5`. Body runs from 17 to 18 px. H1 (`--step-5`) runs from 36 to 60 px. Line length is capped at `--reading: 68ch`.
- **Headings** are serif, sentence case and tight. Eyebrows are uppercase Figtree, tracked, in olive.
- **Writing:**
  - plain English, Indian/British spelling (personalised, centre), short sentences;
  - "may", not "will";
  - limits stated as clearly as benefits;
  - no superlatives, exclamation marks or fake urgency;
  - **no em dashes or en dashes anywhere on the site** (owner's rule, 18 Dec 2026):
    - instead of an em dash, write a comma, colon, full stop or brackets, or a hyphen where a separator is needed;
    - ranges and page-title separators use a plain hyphen, with the same spacing an en dash had: "9 am - 8 pm", "Mon-Sat", "Privacy Notice - Har’s Wellness";
    - every build fails if either dash reaches any output file, as a character or an HTML entity.

## 3. Space and layout

- **Space scale:** `--space-3xs` (4 px) … `--space-3xl` (72–136 px, fluid).
- **Gutter:** `--gutter` (18–40 px).
- **Containers:**
  - `.container`: 1200 px;
  - `.container--narrow`: 820 px, centred, for reading pages and their heroes (`page-hero--article`, `page-hero--narrow`);
  - `.container--measure`: 820 px reading width that keeps the page's left edge, for sections inside wide service pages.
- **Breakpoints** are mobile-first:
  - 560 px: hero action grid, action-bar labels;
  - 600, 640 and 760 px: grids;
  - 860, 900 and 960 px: two-column layouts;
  - **1000 px: desktop navigation and header height 80 px** (68 px below);
  - 1080 px: wide hero.
- **Header:** sticky glass. Desktop has a "Services" disclosure menu. Mobile has a full-screen menu; the page behind it is made `inert` and Escape closes it.
- **Mobile action bar** (below 1000 px), fixed at the bottom: **Call · Directions · Book**. Below 430 px "appointment" is visually hidden so the labels never wrap. Page content is padded so the bar never covers the last lines.

## 4. Shape, depth and glass

- **Radii:** 10 / 16 / 24 / 34 px and pills. The doctor portrait uses an arch-shaped frame.
- **Shadows:** `--shadow-1` for cards, `--shadow-2` for menus, `--shadow-glass` for glass panels (inner highlight plus soft drop).
- **Glass** is used only where something sits over content: the header, the action bar and the Home clinic panel. It uses `backdrop-filter: blur(14–18px) saturate(1.3–1.4)` over 74–82% ivory, inside `@supports`. **Without support it falls back to 97% opaque ivory**, so text contrast never depends on the blur.

## 5. Components (`src/lib/components.mjs`, `src/lib/page-kit.mjs`)

| Component | Notes |
|---|---|
| Buttons | Primary (olive, white text), secondary (outlined), `--block`, `--sm`. At least 44 px tall. An icon plus a text label; never an icon alone. |
| Hero (Home) | The H1 is the descriptive kicker plus the tagline. Book / Call now / WhatsApp, then the address, hours and portrait. |
| Page hero | Breadcrumbs, eyebrow, H1, lead, optional actions (`actions--hero`: on mobile Book spans the full width, Call and WhatsApp sit side by side) |
| At-a-glance box (`.glance`) | A definition list: what it is, who provides it, where, fees, how to book |
| Check and limit lists | ✓ "may help" and ⓘ "cannot" lists, given equal weight |
| Notice | Tones: default (sage, ⓘ icon) and warm (amber, alert icon) for "see a doctor" cautions. The white "medical" tone was removed on 18 Dec 2026 with the "not a diagnosis" box (owner's request). |
| FAQ | Native `<details>`/`<summary>` with stable `id`s, a short answer first, then "Read more" |
| On this page (`.toc`) | Section links on long pages and articles |
| Tables | `<section class="table-wrap" tabindex="0">`, keyboard-scrollable on small screens, with `scope` on headers |
| Cards | Service cards (visually-hidden text makes "Read more" and "Book" links unique), therapy cards (what it is / what to expect / check with the doctor first), read cards |
| CTA band | Ending on every page: Book / Call / WhatsApp |
| Visit block | Address, hours, "please call before visiting", Directions. The map loads only on click (`Show map`), so nothing from Google loads by default. |
| Enquiry form | Labels outside fields, autocomplete hints, an error summary that receives focus, field errors linked with `aria-describedby`, a live status region, and honest states (sending, received, could not confirm, not sent, offline). It works without JavaScript. |
| Sources | Numbered references `[1]`, linked to the source list |
| Review line | "Reviewed by … · Last reviewed …" on approved clinical pages (from the sign-off record) |
| Preview-only | Draft banner (an `aside` landmark) and yellow "To confirm before publishing" notes. **The build fails if either appears in production.** |

## 6. Motion

Motion is limited to short transitions on hover and focus (160 / 260 ms, `--ease`) and menu open and close. Smooth scrolling happens only under `prefers-reduced-motion: no-preference`. With `reduce`, all animation and transition durations become 0.01 ms. There are no scroll-triggered animations.

## 7. Accessibility rules (WCAG 2.2 AA)

- A skip link to `#main`. Landmarks: header, nav, main, footer, aside. `lang="en-IN"`. Exactly one H1 per page, with headings in order.
- A visible **3 px focus outline** on every interactive element (verified), never removed.
- **Target size:** buttons, menu controls, action-bar links, FAQ questions and form fields are at least 44 px tall. Every target meets WCAG 2.2's 24 × 24 px minimum. The smallest are:
  - breadcrumb links: 24 px high;
  - the consent checkbox: 24 × 24 px, and its whole label is clickable too;
  - the desktop Services chevron: 32 × 44 px.

  184 controls were measured on Home, Contact, Naturopathy and FAQ at 390 and 1440 px (18 Dec 2026).
- Information is never conveyed by colour alone: list icons carry text meaning, and errors carry text.
- **Forms:** visible labels, an error summary that receives focus, inline errors and no time limits.
  - Spam is filtered invisibly: an `aria-hidden` honeypot, a minimum fill time and rate limits.
  - There is no CAPTCHA by default. Cloudflare Turnstile can be switched on if spam appears.
- Results: **axe-core 0 violations** (22 pages × 2 widths), plus keyboard checks for the skip link, menu, Escape, focus return, the disclosure and the FAQ (`TESTING_REPORT.md`).

## 8. Imagery

- Only authentic assets: **the doctor's portrait** and **the logo**, trimmed and optimised.
  - The portrait: AVIF and WebP at 360, 540, 720 and 861 px (plus a JPEG fallback), and a square crop at 96, 192 and 384 px. All are served with `srcset`, with width and height always set.
  - The logo is trimmed and resized from the 445 KB, 2052 × 746 px original:
    - 340 × 120 and 511 × 180 px PNG/WebP for the header and footer;
    - 600 × 211 px for structured data.
  - Icons: 192, 512 and maskable 512 px. Open Graph image: 1200 × 630.
- Alt text describes what is in the image. Decorative images use `alt=""`.
- The client's four suggested alt texts await real photos (`CONTENT_MAPPING.md` §4).
- To add photos, put originals in `src/originals/`, run `tools/scripts/optimize-images.mjs`, and use the `portrait()` pattern with explicit dimensions.
