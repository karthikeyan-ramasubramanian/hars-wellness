# Performance report

**Status:** lab measurements only.
- **Before:** the live site. **After:** a local production-mode build served by the Cloudflare Pages emulator (`wrangler pages dev`).
- **No field data exists** for either version. CrUX could not be retrieved for the live site (PSI quota without a key), and traffic is probably below CrUX thresholds anyway.
- **Re-measure on the real URL after deployment.** Local numbers exclude real network latency and Cloudflare edge behaviour.

## 1. Method

- Lighthouse **13.9.0**, headless Chrome, **3 runs per page and form factor**, median reported (`tools/scripts/lighthouse.mjs`). Raw data:
  - before: `docs/evidence/lighthouse.json`;
  - after: `docs/evidence/lighthouse-redesign-mobile.json` and `lighthouse-redesign-desktop.json`.
- **Mobile:** Lighthouse defaults (simulated slow 4G at 150 ms RTT and 1.6 Mbps, 4× CPU slowdown, Moto G Power viewport). **Desktop:** 40 ms RTT, 10 Mbps, no CPU slowdown, 1350 × 940.
- **Pages:** Home, Contact, Naturopathy (the priority service) and PCOS lifestyle support (the second priority service).
- **Hygiene:**
  - *Validity.* Runs without a performance score are excluded and repeated (an earlier batch had one invalid Contact run). The final 24 runs are all valid.
  - *Machine load.* The final runs (18 Dec 2026, 13:38–13:41 UTC) are of the final code. The test machine was shared with other desktop applications: load average ≈ 3 on 4 cores. Lab TBT is sensitive to this. An earlier run at 12:57 UTC on a quieter machine gave **Perf 100 and TBT 0–80 ms on all four mobile pages**. Its build differed only by a `try/catch` around the analytics set-up, which adds no work during page load. Both sets meet every target. The final, slower set is reported below.
  - *Analytics.* GA collection endpoints are blocked in Lighthouse, so no test hits reach the live property. gtag.js itself is allowed and would be measured if it loaded. It did not load in any run: GA waits for the first interaction or about 6 s of idle time, and no third-party host appears in any run.
- **After-build:** made by `tools/scripts/release-dry-run.mjs`, which is production mode with all pages except Testimonials approved in a temporary copy. This is identical to a real release except for the "DRY RUN" reviewer label.

## 2. Results (median of 3)

### Mobile

| Page | Version | Perf | A11y | Best pr. | SEO | FCP | **LCP** | **TBT** | **CLS** | Transfer | Requests |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Home | before (live) | 54 | 88 | 73 | 100 | 1.72 s | **7.41 s** | **711 ms** | 0 | 1,764 KB | 49 |
| Home | **after** | **100** | **100** | **100** | **100** | 0.80 s | **0.80 s** | **49 ms** | **0** | **113 KB** | 10 |
| Contact | before | 64 | 85 | 73 | 100 | 1.8 s | 4.6 s | 590 ms | 0 | 1,599 KB | — |
| Contact | **after** | **97** | **100** | **100** | **100** | 0.80 s | **0.80 s** | **208 ms** | **0** | **93 KB** | 10 |
| Naturopathy | before | 73 | 88 | 73 | 100 | 1.7 s | 4.0 s | 462 ms | 0 | 1,267 KB | — |
| Naturopathy | **after** | **100** | **100** | **100** | **100** | 0.83 s | **0.83 s** | **67 ms** | **0** | **89 KB** | 8 |
| PCOS lifestyle support | after (new page) | 99 | 100 | 100 | 100 | 0.83 s | 0.83 s | 101 ms | 0 | 88 KB | 8 |

Run ranges, after (all 12 mobile runs):
- Performance: 90–100. The single 90 was a PCOS run with a 400 ms TBT spike; its other two runs scored 99–100.
- LCP: 786–866 ms.
- TBT: 48–400 ms. Contact's runs were 60, 208 and 312 ms.
- CLS: 0 in every run.

Contact carries the most script: the form script `enquiry.js` on top of `site.js`. If field INP is ever high, look there first.

### Desktop

| Page | Version | Perf | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|
| Home | before | 89 | 1.8 s | 92 ms | 0.002 | 1,955 KB |
| Home | **after** | **100** | **0.32 s** | 0 ms | 0 | 108 KB |
| Contact | before | 81 | 2.9 s | 79 ms | 0.002 | 1,829 KB |
| Contact | **after** | **100** | **0.27 s** | 0 ms | 0 | 93 KB |
| Naturopathy | before | 95 | 1.2 s | 33 ms | 0.002 | 1,275 KB |
| Naturopathy | **after** | **100** | **0.28 s** | 0 ms | 0 | 89 KB |
| PCOS lifestyle support | after | 100 | 0.26 s | 0 ms | 0 | 88 KB |

On desktop, Performance, A11y, Best practices and SEO are 100 in every run. Two single runs showed a small layout shift of 0.034, one on Contact and one on Naturopathy. That is well under 0.1, and every median is 0.

### Against the targets in the brief

| Target | Result (lab) |
|---|---|
| Mobile Performance ≥ 90 | Medians 97–100; no single run below 90 ✔ |
| Desktop Performance ≥ 95 | 100 on all 4 pages ✔ |
| Accessibility, Best practices, SEO ≥ 95 | 100 / 100 / 100 ✔. SEO is scored on the production-mode build; preview builds are deliberately `noindex`, which costs about 30 points. |
| LCP ≤ 2.5 s | 0.80–0.83 s mobile (median); 0.87 s worst run ✔ |
| INP ≤ 200 ms | **Not measurable in the lab.** TBT, the lab proxy, is 49–208 ms (medians) on a loaded machine and 0–80 ms on a quiet one. **INP must be confirmed from field data after launch**; see the GA note in §4. |
| CLS ≤ 0.1 | 0 mobile; ≤ 0.034 desktop ✔ |

## 3. What changed, and why it is fast

| Before | After |
|---|---|
| Bootstrap, Bootstrap Icons, Font Awesome, AOS, Swiper and template CSS (about 500 KB raw, render-blocking) | One stylesheet, **52 KB (10 KB gzipped)** |
| jQuery-era template JS; `GLightbox is not defined` crashed `main.js` | `site.js` **14.0 KB (4.4 KB gzipped)**, plus `enquiry.js` **15.3 KB (5.4 KB gzipped)** on Contact only, both `defer` |
| Google Fonts (third party); declared fonts never loaded | Self-hosted Figtree variable (20 KB) and Newsreader 500 (24 KB) WOFF2, `font-display: swap`, metric-matched fallbacks |
| Full-screen preloader until `window.load` | None. The LCP element is the hero text on mobile and the portrait on desktop Home. |
| 445 KB logo, AVIF named `.jpg`, 91 KB favicon | Trimmed logo PNG 7 KB; portrait AVIF 8–24 KB, chosen by screen width through `srcset`; proper icons |
| Google tag, Ads tag, Tawk, Elfsight, Maps iframe and Cloudflare insights on every load | **No third-party requests on load.** GA4 loads only after interaction or idle (production only); the map loads on click. |
| 38–55 requests, 1.3–2.0 MB | 8–10 requests, 88–113 KB |

**Caching:** fingerprinted assets (`/assets/*`) are sent with `Cache-Control: public, max-age=31536000, immutable`. HTML is revalidated by Cloudflare.

## 4. Caveats and follow-ups

- **Lab, not field.** After deployment, run `node tools/scripts/lighthouse.mjs --base https://harswellness.in --pages /,/contact,/naturopathy --runs 3` for both mobile and desktop. Then compare with this report and with the before-numbers above, which were measured on the live URL.
- **GA4 cost is outside the lab window.** gtag.js loads after the first interaction or about 6 s idle. In the field, its download and parse can coincide with an early tap and add to INP for that interaction. If field INP exceeds 200 ms, options are: load GA only on idle, drop GA4 and keep the first-party counts, or move it to a later trigger.
- **Map:** the Google Maps iframe loads only when "Show map" is pressed, so it never affects page load. Its own performance is Google's.
- **Fonts:** one variable sans and one serif weight. Adding more weights or styles would add 20–25 KB each. Keep to the current two files.
