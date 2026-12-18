# Project audit — harswellness.in

Audit date: 18 December 2026 (baseline, before any change). Auditor: Claude Code acting as engineer/designer/SEO/QA.
Evidence lives in `docs/evidence/` (screenshots, diagnostics JSON, Lighthouse JSON). Issue IDs (HW-xxx) refer to
`ISSUE_TRACKER.md`.

## 1. What exists

| Item | Finding |
|---|---|
| Stack | Hand-edited static HTML from the paid "MediNest" Bootstrap template (BootstrapMade). Bootstrap 5.3, Bootstrap Icons, Font Awesome, AOS, Swiper, GLightbox (referenced but not loaded). No build step, no package.json. |
| Pages | `/` (index.html), `/about`, `/naturopathy`, `/aesthetic`, `/contact`, `/testimonials`. Six pages in total. |
| Hosting | **Cloudflare Pages** (Cloudflare nameservers, proxied A/AAAA, `server: cloudflare`, 308 `.html` → clean URL, SPA-style fallback when no `404.html`, Pages default headers). Repo `github.com/karthikeyan-ramasubramanian/hars-wellness`, branch `main`, most likely Git-integrated auto-deploy. |
| Live vs repo | Live HTML/CSS/JS match `main` @ `0814483` (24 Sep 2026) except Cloudflare Email Obfuscation rewriting the e-mail address. |
| DNS | No MX records; Google Search Console verification TXT present (domain property likely exists). |
| Forms | `contact.html` posts to `contact.php` (relative → `/contact.php`). `forms/contact.php` needs the pro-only `php-email-form.php` library, which is absent. |
| Third parties | Google tag (GA4 `G-DVFVZY7VY1` + Google Ads `AW-18053823254`) in `<head>` of every page; Google Fonts (Poppins); Tawk.to chat; Elfsight popup form; Google Maps iframe on Contact; Cloudflare Web Analytics (zone-level injection). |

## 2. Inquiry path (search → enquiry received)

Tested 18 Dec 2026 without submitting personal data:

1. **Website enquiry form — broken for every visitor (HW-001, critical).** `POST https://harswellness.in/contact.php` → **405 Method Not Allowed** (Cloudflare Pages serves static files only; PHP never executes). `/forms/contact.php` is served as a *download of the PHP source*. The template's `validate.js` then prints the raw error (`405 … https://harswellness.in/contact.php`) into the page via `innerHTML`. No website form enquiry can ever have reached the clinic on this hosting.
2. **Elfsight popup form (HW-003, high).** A full-screen mobile popup ("Just fill the form! You Deserve Better Care") on the *free* Elfsight plan collects name, age, phone and location. Submissions go to the Elfsight dashboard, not to the clinic inbox, unless notifications were configured. **Owner action: log in to Elfsight and export any unseen submissions now — there may be unanswered patient leads.** The popup is also an intrusive interstitial on mobile and collects data (age) that is not needed.
3. **Tawk.to chat (HW-004, high).** The embed script is blocked by CORS on every page load (`No 'Access-Control-Allow-Origin' header`), so the chat widget never appears. **Owner action: check the Tawk.to inbox for historic offline messages.**
4. **Phone.** `tel:` links exist in some places, but the hero "For Enquires" number, the footer phone and the Contact page "Call Us" box are plain text (HW-007). The footer's tel link is wrapped around the doctor's name inside another link (invalid nested anchors, HW-015).
5. **WhatsApp.** Floating "BOOK NOW" button opens `https://wa.me/918438359528?text=` (works; empty prefilled text). It is labelled "Book now", which implies a booking (HW-036).
6. **Directions.** "Get Directions" links to the Contact page, not to Maps. The Contact map embed is a dropped coordinate (12.9338, 80.2039), not a verified Google Business Profile place (HW-006).
7. **Book/Schedule buttons.** Mixed destinations: `contact.html` (top of page, form far below the fold on mobile), `tel:` links, and copy promising "guaranteed time slots" (HW-005, HW-036).
8. **Menus.** All 11 "Treatments" items link to `/contact`; all Aesthetic and Naturopathy sub-items link to the same parent page without anchors (HW-009).

### Why enquiries may have dropped (to be confirmed with data the owner holds)

| # | Hypothesis | Evidence available to me | Status |
|---|---|---|---|
| H1 | Website form has never delivered on Cloudflare Pages | POST → 405, PHP source downloadable | **Confirmed** (constant, not a recent change) |
| H2 | Popup/chat leads sit unseen in Elfsight/Tawk dashboards; Elfsight free-plan view limits can silently hide the popup | Popup is free plan; Tawk blocked | Needs owner login |
| H3 | Google Business Profile change (suspension, edits, wrong pin, hours, category, fewer photos/reviews) — the main driver of walk-ins | No access | Needs owner data |
| H4 | Google Ads stopped or ads disapproved (healthcare claims such as "99% curable rate", disease lists) | Ads tag present; no account access | Needs owner data |
| H5 | Organic visibility loss (thin pages, soft 404s, `www` duplicate, unsupported YMYL claims) | Confirmed technical issues; no Search Console access | Partly confirmed |
| H6 | Slow, cluttered mobile experience (LCP 7.4 s lab; popup interstitial; no headline/CTA on first mobile screen) | Lighthouse + screenshots | Confirmed (lab) |
| H7 | Seasonality / competition / external events | None | Unknown |

The last deployment before the reported two-month drop (≈ mid-Oct → mid-Dec 2026) was 24 Sep 2026 (`seo-update`: about-page FAQs + CSS). It introduced duplicate IDs (FAQ 8–11 cannot open) but nothing that would on its own stop enquiries. **Required owner data** (not available to me): Search Console performance (last 60 complete days vs the previous 60 and year on year; branded vs service queries; device; landing pages), Google Business Profile insights (calls, direction requests, website clicks, views), Google Ads history, GA4, Elfsight and Tawk inboxes, and a clinic log of calls and walk-ins.

## 3. Baseline measurements (lab)

Lighthouse 13.9.0, three mobile runs per page (median), one desktop run, live site, 18 Dec 2026, Chrome 159 headless. Raw data: `docs/evidence/lighthouse.json`. Field (CrUX) data could not be retrieved (PageSpeed Insights API quota exhausted without a key; the site is probably below CrUX traffic thresholds anyway).

| Page | Form | Perf | A11y | Best pr. | SEO | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | mobile | 54 | 88 | 73 | 100 | 1.7 s | 7.4 s | 711 ms | 0 | 1,764 KB |
| Contact | mobile | 64 | 85 | 73 | 100 | 1.8 s | 4.6 s | 590 ms | 0 | 1,599 KB |
| Naturopathy | mobile | 73 | 88 | 73 | 100 | 1.7 s | 4.0 s | 462 ms | 0 | 1,267 KB |
| Home | desktop | 89 | 89 | 73 | 100 | 0.6 s | 1.8 s | 92 ms | 0.002 | 1,955 KB |
| Contact | desktop | 81 | 85 | 73 | 100 | 0.7 s | 2.9 s | 79 ms | 0.002 | 1,829 KB |
| Naturopathy | desktop | 95 | 88 | 73 | 100 | 0.7 s | 1.2 s | 33 ms | 0.002 | 1,275 KB |

Failing audits (mobile Home/Contact): errors-in-console, third-party-cookies, color-contrast, heading-order, link-name, label-content-name-mismatch, frame-title, inspector-issues.

Runtime diagnostics (`docs/evidence/baseline/diagnostics.json`): cold homepage load 1.9 MB / 38 requests; third-party hosts: googletagmanager, googleads.g.doubleclick.net, google.com/.co.in, fonts.googleapis.com, embed.tawk.to, elfsightcdn.com (+2), static.cloudflareinsights.com. Console: `GLightbox is not defined` (every page, halts `main.js`), Tawk CORS failure.

Screenshots: `docs/evidence/baseline/` — home and contact at 360/390/430/768/1024/1440/1920 px (viewport and full page), other pages at 390 and 1440 px, popup capture `home-390-elfsight-popup.png`.

## 4. Findings by area

### Functional and links
- Form, chat, popup and directions issues above (HW-001…HW-007).
- Soft 404: any unknown URL (e.g. `/this-page-does-not-exist`, `/faq`, `/.git/HEAD`) returns the homepage with **200** (HW-010).
- `https://www.harswellness.in/` serves a full duplicate with 200 (HW-011).
- Internal links use `*.html`, so every internal click and crawl costs a 308 redirect hop (HW-012).
- Dead `href="#"` links in hero quick actions; placeholder social links to `https://facebook.com` and `https://x.com`; `#` links on Contact (HW-019, HW-020).
- `GLightbox is not defined` stops `main.js`, so later initialisers never run (HW-013). About FAQ items 8–11 reuse `id="faqSeven"` and never open (HW-014).

### Content and claims (YMYL)
- Unsupported or unverifiable claims: "99% Curable Rate", "2.5K+ Patients Treated/Happy Customers", "5+ Years Experience", "Best Naturopathy & Aesthetic Clinic", "Certified Doctors", "TNCEA Accredited", "zero side effects", "Proven Results", "Removes body toxins", "guaranteed time slots", and an "Areas of Excellence" list including cancer, heart, liver, neurological and respiratory diseases (HW-016).
- **A patient's laboratory report (AMH values, age, gender, pin code, test dates) is published** as `testi-report.webp` under "Testimonial Report" — health data plus an implied outcome claim (HW-017).
- Written testimonials: permission status unknown; contain health details (HW-018).
- Template remnants: hospital stock alt text ("Modern hospital facility", "Medical procedure"), commented lorem ipsum blocks, AI/stock illustrations with keyword-stuffed alt text, typos ("For Enquires", "Stress Managament", "Tounge analysis") (HW-022, HW-032, HW-033).
- Unverified scope: "Ayurveda" and "Physiotherapy" cards; iris/tongue/pulse diagnosis in FAQs (HW-040).

### SEO, local SEO, GEO/AEO
- Same meta description on five pages; generic titles ("About - Har's Wellness"); H1s "Why us", "Contact", "Aesthetic"; keyword-stuffed `meta keywords` listing towns the clinic is not in (HW-026).
- No structured data of any kind; no Open Graph or social cards; no breadcrumb markup; sitemap lists 6 URLs with one identical `lastmod` (HW-026).
- No FAQ page, no service pages, no educational content; the client's PCOS and facial-lifting copy is unpublished.
- NAP inconsistent: footer omits door number and landmark; hours give no weekday range; e-mail masked by Cloudflare for crawlers (HW-021, HW-031, HW-035).
- Preview deployments (`*.pages.dev`) are indexable (no `X-Robots-Tag`) (HW-034).

### Performance
- Render-blocking Bootstrap + Bootstrap Icons + Font Awesome CSS (~350 KB raw), 153 KB template CSS, AOS, Swiper, Google tag in `<head>`, Google Fonts, Tawk, Elfsight, full-screen preloader removed only on `window.load` (HW-023).
- Logo PNG 445 KB (2052×746) shown at ~200 px; favicon 91 KB and not square; `w1.jpg` is actually AVIF (breaks older Safari) (HW-022).
- Fonts declared in CSS (Roboto, Ubuntu) are never loaded, so typography differs by device (HW-024).

### Accessibility (WCAG 2.2 AA)
- Accent text `#96b33c` on white = 2.4:1; icon-only links without names; map iframe without title; empty logo alt on inner pages; mobile menu toggle is an `<i>` (not focusable, no name); no skip link; weak focus styles; scroll animations ignore `prefers-reduced-motion`; heading order skips (HW-025).

### Security and privacy
- No CSP, HSTS, `frame-ancestors`/`X-Frame-Options`, Permissions-Policy; `Access-Control-Allow-Origin: *` on HTML (Pages default) (HW-027).
- PHP source (with recipient address) downloadable; anything added to the repo root (docs, prompts) would be published because the deploy root is the repo root (HW-027).
- No privacy notice although three tools collect personal data (HW-030).
- GA4 receives full page paths and titles, which would reveal health interests once condition pages exist; Google Ads tag is an ad pixel (HW-028).

## 5. Constraints and decisions taken from the audit

- Keep static HTML on Cloudflare Pages (no framework migration). Add a zero-dependency Node build (`scripts/build.mjs`) that writes `dist/`, so docs and tooling are never deployed.
- Replace the PHP form with a **Cloudflare Pages Function** (`functions/api/enquiry.js`) — the hosting's supported server-side runtime.
- Keep existing URLs (`/`, `/about`, `/naturopathy`, `/aesthetic`, `/contact`, `/testimonials`); add new pages; redirect old template URLs.
- Use only the authentic doctor portrait and the official logo; drop AI/stock illustrations.
- Remove the Elfsight popup, Tawk.to and the Google Ads tag; keep GA4 in a hardened, deferred mode (owner decision recorded in `PROJECT_STATUS.md`).
