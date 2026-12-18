# Final report: Har's Wellness website redesign

18 December 2026 · branch `redesign/premium-2026` (committed and pushed to GitHub at the owner's request; **not merged into `main`, so the live site is unchanged**)

**Status labels** used throughout, as the brief requires:

| Label | Meaning |
|---|---|
| **Implemented** | Built |
| **Verified** | Tested and verified *locally*: a production-mode build in the Cloudflare Pages emulator, tests run and observed |
| **Pending external config** | Needs a setting in Cloudflare, Google or a provider |
| **Pending client** | Needs the owner to confirm a fact |
| **Pending medical review** | Needs Dr. Thamaraiselvi P's sign-off |
| **Blocked (no access)** | Needs data or accounts that were not available |

Nothing is verified on the live site, because nothing has been deployed.

---

## 1. Executive summary

**The main reason the website produced no enquiries is confirmed: its contact form has never worked on this hosting.**
- Every submission returned **405**, because the site sends PHP to Cloudflare Pages, which cannot run it.
- The other lead paths were also failing quietly:
  - a third-party popup kept leads in its own dashboard;
  - the chat widget never loaded;
  - phone numbers were plain text;
  - "Get Directions" opened the Contact page.
- The mobile site was slow (lab LCP 7.4 s).
- The site also carried claims a clinic must not make ("99% curable rate", disease lists) and a **patient's lab report**.

Possible external causes of the two-month drop cannot be checked without access the brief did not include (**Blocked (no access)**): Google Business Profile changes, Ads disapprovals, organic visibility. Owner-side checks are listed in §18 and §25.

**What was built:** a new 22-page site on the same Cloudflare Pages hosting.
- **Leads:** a working, honest enquiry form (a Pages Function), and Call, WhatsApp and Directions one tap away on every page.
- **Content:** evidence-based copy with sources and the client's content mapped in full.
- **Search:** structured data and local SEO built in.
- **Lab performance:** mobile LCP ≈ 0.8 s, about 100 KB per page.
- **Quality:** WCAG 2.2 AA checks clean, strict security headers, and analytics that cannot leak health interests or block an enquiry.

**Release gates in the build** make it impossible to publish unreviewed clinical pages, a false "Reviewed by" line, testimonials without consent, or analytics on preview copies.

**What stands between this and launch:**
1. clinical sign-off;
2. confirmation of business facts;
3. delivery credentials in Cloudflare;
4. one witnessed test enquiry;
5. the owner's approval to merge.

## 2. Existing website audit findings

Full detail: `PROJECT_AUDIT.md`.

| Area | Finding |
|---|---|
| Enquiry form | `POST /contact.php` → **405 for every visitor**. The PHP source was downloadable. |
| Other lead paths | Elfsight popup kept leads in its dashboard. Tawk.to was blocked by CORS. The phone was plain text in 3 places. Directions went to Contact. "Book" links went to mixed destinations. |
| Claims and privacy | "99% curable rate", patient counts, "best", "zero side effects", a disease list including cancer. **A patient lab report** (AMH values, age, pin code) was published as a testimonial. |
| Technical | Soft 404s (homepage served with 200). `www` duplicate. `.html` hops. A script crash (`GLightbox is not defined`). Duplicate FAQ ids, so FAQs 8–11 never opened. Invalid HTML. |
| Performance (mobile lab) | Home 54 / LCP 7.41 s / TBT 711 ms / 1.76 MB; Contact 64; Naturopathy 73 |
| SEO | Generic titles and H1s, duplicate descriptions, no schema, thin sitemap, keyword stuffing |
| Accessibility | Contrast, names, focus, skip link, menu toggle, reduced motion, heading order |
| Security | Pages default headers only; repository files deployable |

## 3. Identified issues and resolutions

42 issues are tracked (`ISSUE_TRACKER.md`): 3 critical, 16 high, 13 medium, 10 low.
- **40 are Implemented**, and their fixes are **Verified** locally. Several also have an owner step:
  - HW-001: live delivery;
  - HW-003, HW-004: lead exports;
  - HW-006: Maps pin;
  - HW-017: image removal in Search Console;
  - HW-018: consent;
  - HW-021: e-mail;
  - HW-030, HW-031, HW-040: facts.
- **2 are Pending external:**
  - HW-011, the `www` → apex redirect rule;
  - HW-041, owner data exports.
- **Critical issues, all resolved in the build:**
  - HW-001: the form → a Pages Function with honest states;
  - HW-016: unsupported claims → removed, and the build refuses them;
  - HW-017: the lab report → removed from pages and output (Search Console removal is an owner step).

## 4. Before-and-after technical comparison

| | Before | After |
|---|---|---|
| Source | Hand-edited template HTML; the whole repository deployed | `src/` → zero-dependency Node build → `dist/`; only the build output is deployed |
| Pages | 6 HTML pages + template leftovers | 22 pages (19 content pages, a 404 and 2 enquiry-result pages), all generated from one business record |
| CSS / JS | Bootstrap, Bootstrap Icons, Font Awesome, AOS, Swiper and template CSS; template JS crashing | 52 KB CSS (10 KB gzipped); `site.js` 14 KB; `enquiry.js` 15 KB on Contact only |
| Fonts | Google Fonts, declared fonts never loaded | Two self-hosted WOFF2 files (44 KB) with metric-matched fallbacks |
| Form | PHP → 405 | Pages Function: validation, spam and rate limits, deduplication, Resend or signed webhook, honest states, works without JS |
| Third parties on load | GA, Ads tag, Tawk, Elfsight, Maps iframe, Google Fonts | **None.** GA4 deferred and production-only; map on click |
| Structured data | None | JSON-LD `@graph` per page: MedicalClinic, Person, Service, Article, FAQPage (FAQ only), BreadcrumbList |
| Headers | Pages defaults | CSP (hashed boot script), HSTS, frame denial, nosniff, Referrer-Policy, Permissions-Policy, COOP |
| 404 / URLs | Soft 404, `.html` links, `www` duplicate | Real 404, clean URLs, 301/308 map; `www` rule documented |
| Quality gates | None | Build lints (including a house-style check that blocks em and en dashes); 37 tests; release gates for sign-off, attribution and consent |

## 5. Before-and-after performance measurements

Lighthouse 13.9.0, lab, 3 runs, median. Details in `PERFORMANCE_REPORT.md`.

| Mobile | Perf | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|
| Home, before → after | 54 → **100** | 7.41 s → **0.80 s** | 711 → 49 ms | 0 → 0 | 1,764 → **113 KB** |
| Contact | 64 → **97** | 4.6 s → **0.80 s** | 590 → 208 ms | 0 → 0 | 1,599 → **93 KB** |
| Naturopathy | 73 → **100** | 4.0 s → **0.83 s** | 462 → 67 ms | 0 → 0 | 1,267 → **89 KB** |
| PCOS lifestyle support (new) | — → 99 | — → 0.83 s | — → 101 ms | 0 | 88 KB |

- **Desktop:** 100 on all four pages; LCP 0.26–0.32 s.
- **A11y, Best practices and SEO:** 100 in every run.
- **Caveats:** the final runs were on a machine under other load. An earlier quieter run gave 100 and TBT ≤ 80 ms everywhere. **This is not field data:** re-measure live (§23), and confirm INP from field data.

## 6. Completed design improvements (Implemented, Verified)

- **Direction:** calm and premium. Warm ivory, deep teal ink and logo greens. Restrained glass on the header, action bar and one panel, with a solid fallback. No carousels, popups, stock or AI imagery.
- **Mobile-first:** the first screen shows the H1, location and Book/Call/WhatsApp. A fixed action bar (Call · Directions · Book) appears below 1000 px.
- **Type and colour:** a fluid type scale; every normal-size text colour pair computed at ≥ 4.94:1 contrast; main controls at least 44 px tall.
- **Captures:** every template at 360–1920 px (140 captures, no overflow).
- **Reference:** `DESIGN_SYSTEM.md`; screenshots in `evidence/redesign/`.

## 7. Completed functional improvements (Implemented, Verified)

- **Enquiry form:**
  - inline validation with an accessible error summary;
  - topic preselected from service pages;
  - success only after confirmed delivery, shown with a reference `HW-XXXXXX`;
  - "could not confirm" on a provider timeout; "not sent", with Call and WhatsApp, on failure;
  - offline handling; works without JavaScript.
- **Spam and abuse:** honeypot, minimum fill time, 5 per IP per 10 minutes, 3 per phone per hour, idempotent retries, duplicate detection. Optional Turnstile.
- **Call, WhatsApp and Directions:**
  - `tel:` links everywhere;
  - WhatsApp opens with a generic greeting (never a health topic);
  - a labelled Maps search link, with the map loading on click.
- **Navigation:** real service pages, a Services menu, native FAQ disclosure with stable anchors, and a real 404.
- **"Found us via":** each enquiry carries a coarse source category, e.g. Google Business Profile / Maps, so the clinic can see what produces leads.

## 8. SEO implementation summary (Implemented, Verified)

- **One search intent per page** (`SEO_GEO_AEO_STRATEGY.md` §1).
- **Build-enforced metadata:** unique titles and descriptions, one H1, canonical URLs, Open Graph.
- **Crawling:** a generated sitemap (published pages only); robots.txt; previews noindex.
- **URLs:** clean, with legacy redirects. Every rule was verified in one hop.
- **Internal links:** service ↔ guide ↔ FAQ ↔ Contact; the link lint fails on any broken link or #fragment.
- **Lighthouse SEO** 100 on the production-mode build.

## 9. Local SEO implementation summary

- **Implemented, Verified:**
  - name, address and phone identical everywhere from one record, and in `MedicalClinic` schema;
  - hours;
  - area-specific titles and copy (Pallikaranai, Chennai; Velachery-Tambaram Main Road, above FB Cakes);
  - directions and "please call before visiting".
- **Pending client:**
  - the Maps pin and place link (no coordinates are published until verified);
  - hours, and fees if they are to be shown.
- **Pending external config:** the GBP actions in §25.

## 10. GEO implementation summary (Implemented, Verified)

The aim is to be quotable by AI assistants: Google's AI features, ChatGPT, Perplexity and others.
- **Answer-first structure:** self-contained sections that answer the client's 6 AI-search questions directly.
- **Signals of trust:**
  - named practitioner with qualifications;
  - visible review status and dates once signed off;
  - numbered citations to the WHO, the NHS, the US National Institutes of Health (NCCIH, MedlinePlus), the American Academy of Dermatology, the 2023 international PCOS guideline and peer-reviewed studies.
- **Honesty:** clear limits ("what it cannot do"), and consistent facts across pages and schema.
- **No special AI files**, per Google's guidance. AI-assistant referrals are classified separately in measurement.

## 11. AEO implementation summary (Implemented, Verified)

- **FAQ:** 35 questions on `/faq` in native `<details>`, each with a short direct answer first and a stable anchor. The client's 10 FAQs are all included (`CONTENT_MAPPING.md`).
- **FAQPage schema:** only where the Q&A is visible, i.e. `/faq`. Google retired FAQ rich results on 7 May 2026, so no rich result is expected; the markup still describes the page accurately.
- **Guides:** each has a key-points box and "on this page" navigation.

## 12. Client content implementation mapping

**Implemented.** All appendix content is mapped in `CONTENT_MAPPING.md` (pointer `content-map.md`):
- the 10 numbered FAQs, the 6 AI-search questions, the 4 image suggestions (alt texts ready; **Pending client**: real photos) and the 3 supporting article topics (written);
- services, the tagline (in the Home H1) and the doctor profile.

Client claims without support were rewritten or left out; each is recorded with the reason (`CLINICAL_REVIEW.md` §5).

## 13. Pages created and modified

| Page | Status |
|---|---|
| Home, Contact, About, Naturopathy, Aesthetic, Testimonials | Rebuilt on existing URLs. **Testimonials is held back** (302 → About) until consent. |
| Doctor profile, Services hub, Manual facial lifting, PCOS lifestyle support, Yoga, FAQ, Knowledge Centre, Privacy | New |
| 5 guides: PCOS guide, Manual facial lifting guide, Lifting vs cupping, Double chin, Facial massage after 30 | New |
| 404, Request received, Request not sent | New utility pages (noindex) |

**All 19 content pages are Pending client.** The 11 clinical ones are also **Pending medical review** (§20).

## 14. URL and redirect mapping (Implemented, Verified)

`URL_REDIRECT_MAPPING.md` (pointer `routes.md`) covers each URL's old address, intent, title, H1, internal links and status.
- **Kept URLs:** `/`, `/about`, `/naturopathy`, `/aesthetic`, `/contact`, `/testimonials`. Their `.html` forms → one 308 hop.
- **301s:** template and variant URLs, e.g. `/doctors` → `/dr-thamaraiselvi`, `/appointment` → `/contact`, `/pcos` → `/pcos-lifestyle-support`, `/blog` → `/knowledge-centre`.
- **302s:** a live URL held back for sign-off gets a temporary redirect, not a 404.
- **Verification:** 34 rules on the preview and 36 on production, each verified to reach a 200 in one hop.
- **Pending external config:** the `www` → apex rule.

## 15. Contact form delivery verification

| What | Status |
|---|---|
| Server rules: validation, origin, size, honeypot, timing, rate limits, idempotency, duplicates, no personal data in logs | **Verified** (20 API tests) |
| Browser flows: errors, success only after delivery, failure, timeout, offline, rate limit, no-JS, topic preselect | **Verified** (11 scenarios, Chrome, signed local test inbox) |
| Analytics failure can never block an enquiry | **Verified** (3 scenarios on the production build) |
| No delivery configured → honest "not sent" (503) | **Verified** in the real runtime |
| E-mail via Resend | Request format **Verified** against a mock. **Not tested** against Resend itself. |
| **Live delivery to the clinic** | **Pending external config.** Credentials are not set. **Unverified until a test enquiry is witnessed arriving** (`DEPLOYMENT_CHECKLIST.md` §5). |

## 16. Security and accessibility improvements (Implemented, Verified)

- **Security:**
  - strict CSP, HSTS, frame denial and the other headers (served by the emulator);
  - no inline scripts or styles;
  - only build output deployed;
  - secrets only in Cloudflare;
  - server-side validation and escaping; no personal data in logs;
  - `*.pages.dev` noindex.
- **Privacy:**
  - GA4 only in production, deferred, with advertising features denied;
  - health pages aliased (e.g. `/service-b`), referrers cut to their origin, URL parameters stripped;
  - a privacy notice.
  - **Three leaks were found by testing and fixed:** `utm_term`, GA site search reading `?q=`, and an event-name collision.
- **Accessibility (WCAG 2.2 AA):**
  - axe-core 0 violations on 22 pages × 2 widths;
  - 12/12 keyboard checks;
  - computed contrast and measured target sizes;
  - skip link, landmarks, `en-IN`, reduced motion, an error summary that receives focus.
  - **Not done:** screen-reader and real-device passes (recommended).

## 17. Testing and regression results

All run on the final code (`TESTING_REPORT.md`):

| Suite | Result |
|---|---|
| Unit, API and release-gate tests | **37/37** |
| Browser E2E of the form | **11/11** |
| Analytics-failure scenarios | **3/3** |
| GA privacy checks | **11/11**, three runs in a row |
| axe | **0 violations** |
| Keyboard | **12/12** |
| html-validate | **0 errors** (43 files) |
| Redirect rules | **70/70** |
| Captures | **140**: no overflow, one H1 each |
| Lighthouse | 24 valid runs |
| Release dry run | **9/9** |

**Regression protection:** the build lints and release gates run on every build. The bugs found by testing are listed with their fixes in `TESTING_REPORT.md` §7: 13 entries, several covering more than one issue.

## 18. Remaining dependencies

| Item | Label |
|---|---|
| Clinical sign-off of 11 pages, in Dr. Thamaraiselvi P's name | **Pending medical review** |
| Business pages approved; hours, services offered, fees, qualifications wording, public e-mail, privacy details | **Pending client** |
| Maps pin / verified place link | **Pending client** |
| Testimonial consent (optional) | **Pending client** |
| Real clinic photos for the 4 image slots (optional) | **Pending client** |
| Delivery channel and Production secrets; KV and Analytics Engine bindings; Pages build settings | **Pending external config** |
| `www` → apex redirect rule | **Pending external config** |
| GBP, Search Console and GA4 admin settings | **Pending external config** (owner accounts) |
| Elfsight and Tawk.to lead exports; GBP Insights, Ads and Search Console history to explain the drop | **Blocked (no access)** |
| Field Core Web Vitals; live header scan; Rich Results Test | After launch |

## 19. Required environment variables

Cloudflare Pages → Production (values never in the repository; see `.dev.vars.example`):

| Key | When |
|---|---|
| `RESEND_API_KEY` (secret), `ENQUIRY_FROM`, `ENQUIRY_TO` | E-mail delivery (**recommended**) |
| `ENQUIRY_WEBHOOK_URL`, `ENQUIRY_WEBHOOK_SECRET` (secrets) | Webhook delivery |
| `ENQUIRY_HASH_SECRET` (secret) | Recommended |
| `ALLOWED_ORIGINS`, `ENQUIRY_DELIVERY_TIMEOUT_MS` | Optional |
| `TURNSTILE_SECRET_KEY` + build-time `TURNSTILE_SITE_KEY` | Optional, only if spam appears |
| `NODE_VERSION=22` | Build |

**Bindings:** `ENQUIRY_KV` (KV, recommended) and `EVENTS` (Analytics Engine, optional). Detail in `DEPLOYMENT_CHECKLIST.md` §2.

## 20. Medical content awaiting approval (Pending medical review)

**Clinical pages (11):**
- Naturopathy, Aesthetic, Manual facial lifting, PCOS lifestyle support, Yoga, FAQ;
- the 5 guides: PCOS, Manual facial lifting, Lifting vs cupping, Double chin, After 30.

`CLINICAL_REVIEW.md` lists, for each page, the open questions:
- the devices and products used;
- which peels are offered and who performs them;
- therapy contraindications;
- PCOS referral criteria;
- yoga screening.

It also has the source log, the **source gaps** that are deliberately not cited, and the claims removed.

**Safety text removed at the owner's request (18 Dec 2026).** Four items were removed:
- the footer disclaimer;
- the "This page is general information, not a diagnosis" box (Naturopathy, PCOS lifestyle support, the 5 guides);
- the Naturopathy "Working safely alongside your doctor" section;
- the Contact page's "Not for emergencies" box.

The reviewer notes on the doctor profile and Naturopathy were also taken off the preview; their questions remain in `CLINICAL_REVIEW.md` §2.

Approval must be recorded as `by: 'Dr. Thamaraiselvi P'`. The build refuses any other name, simulated approvals and future dates.

## 21. Deployment instructions

Summary of `DEPLOYMENT_CHECKLIST.md` §2–4. **Each step needs the owner's approval.**
1. Set the Pages build settings: `npm run build:release`, output `dist`, `NODE_VERSION=22`. Add the secrets and bindings.
2. Record approvals in `src/data/review.mjs`. Run `npm test` and `npm run build:release` locally.
3. Push the branch and open a pull request. Cloudflare builds a **preview** (noindex, no GA) to check on a phone.
4. Merge to `main`. This publishes the site.

## 22. Rollback instructions

- **Fastest:** Cloudflare Pages → Deployments → the previous production deployment → **Rollback** (instant).
- **Code:** revert the merge commit on `main`.
- **Caution:** the previous site's form is broken, so prefer fixing forward unless the new site is down.
- The old site stays in `legacy/` and in Git history.

## 23. Post-deployment verification checklist

`DEPLOYMENT_CHECKLIST.md` §5:
- **Witness a real test enquiry**, with the reference matching;
- Call, WhatsApp and Directions on Android and iPhone;
- curl checks: headers, 308 and 404, `pages.dev` noindex, `www` 301;
- robots.txt and sitemap;
- GA4 Realtime shows aliased paths only;
- Lighthouse ×3 on the live URL;
- Rich Results Test;
- an external header scan.

## 24. Google Search Console recommendations

`SEO_GEO_AEO_STRATEGY.md` §7:
- confirm access to the domain property;
- submit the sitemap; inspect and request indexing for Home, Contact and the service pages;
- **remove the old lab-report image URL from Google Images**;
- weekly for 8 weeks: 404s, redirects, canonical issues, query mix (branded / service / "near me");
- expect 2–8 weeks of re-crawling.

## 25. Google Business Profile recommendations

These are owner actions; nothing has been changed. The full 14-point checklist is in `SEO_GEO_AEO_STRATEGY.md` §6:
1. **Check for suspension or Google-applied edits.** This is the most likely external cause of lost walk-ins.
2. An exact business name with no keywords.
3. **The pin on the actual entrance.**
4. Accurate categories, and hours matching the site.
5. Tagged website and appointment links.
6. Services mirroring the site.
7. A 750-character description: a draft is provided, to use after the facts are confirmed.
8. Real photos.
9. An ethical review routine: no gating, and never confirm patient status in replies.
10. Attributes only if true.
11. **Record 6 months of Insights now** as the baseline.
12. The same name, address, phone and hours on Justdial, Practo, Bing and Apple.

## 26. Thirty-day and sixty-day monitoring plans

From `MEASUREMENT_PLAN.md`.
- **Baseline before launch:** GBP Insights for 6 months, the clinic's enquiry and walk-in log, and Search Console.
- **Weekly tally:** form requests by "found via", calls, WhatsApp, directions, walk-ins, form error rate.
- **Day 30:**
  - every request arrives with a reference, and nothing fails silently;
  - form error rate below about 10% (otherwise read the reason codes);
  - Search Console indexing, with no 404 spikes;
  - GBP calls and directions after the profile fixes.
- **Day 60:**
  - trends in requests, calls, walk-ins and the found-via mix;
  - landing pages;
  - which guides lead to Book;
  - then decide the next content and listing work from the data.
- **Field performance:** re-run Lighthouse live, and watch Search Console's Core Web Vitals report if data appears.
