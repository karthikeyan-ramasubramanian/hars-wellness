# Testing report

All results below were **run and observed** on 18 Dec 2026 against the final code. Nothing is marked passed without being run.
- **Environment:** local Chrome (headless) through Puppeteer; the Cloudflare Pages emulator (`wrangler pages dev` 4.176) for the site, Functions, `_headers` and `_redirects`; a local signed-webhook sink standing in for the clinic inbox.
- **Builds tested:**
  - the **preview** build, with drafts, noindex and no GA;
  - a **production-mode** build made by `tools/scripts/release-dry-run.mjs`. It is a temporary copy with simulated approvals and testimonials held back, and is **never deployed**.

## 1. Summary

| Suite | Command | Result | Evidence |
|---|---|---|---|
| Unit + API + release gates | `npm test` | **37 / 37 pass** | console |
| Enquiry form, end to end in Chrome | `cd tools && node scripts/e2e-enquiry.mjs` | **11 / 11 scenarios pass** | `docs/evidence/form-e2e.json` |
| Accessibility (axe-core 4.14.1, installed with Lighthouse 13.9.0 and pinned by `tools/package-lock.json`; WCAG 2.0/2.1/2.2 A+AA + best practice) | `node scripts/a11y-check.mjs` | **0 violations**: 22 pages × 2 widths (preview) + 12 pages × 2 widths (production) | `docs/evidence/a11y.json` |
| Keyboard | same script | **12 / 12 pass** | same |
| HTML validation (html-validate, recommended rules) | `tools/node_modules/.bin/html-validate --config tools/html-validate.json "dist/**/*.html"` | **0 errors**: 22 preview + 21 production files | console |
| GA4 privacy and CSP (production mode, hits answered locally) | `node scripts/ga-privacy-check.mjs --base <prod build>` | **11 / 11 pass**, three consecutive runs | `docs/evidence/ga-privacy.json` |
| Analytics failure cannot block an enquiry (production mode) | `node scripts/analytics-failure-check.mjs --base <prod build>` | **3 / 3 pass** | `docs/evidence/analytics-failure.json` |
| Release dry run | `node tools/scripts/release-dry-run.mjs` | **9 / 9 checks pass** | console |
| Lighthouse ×3, mobile and desktop | `node scripts/lighthouse.mjs …` | All 24 runs valid. Mobile Perf medians 97–100 (no run below 90); desktop 100. A11y, BP and SEO 100 in every run. | `PERFORMANCE_REPORT.md` |
| Build lints (every build) | `npm run build:preview` | Pass, no warnings | console |
| Routes and redirects | curl against the emulator | Every page 200 (21 preview, 20 production); unknown URL 404; `.html` and trailing-slash URLs → 308 to the clean URL; query strings kept. **Every redirect rule** (34 preview, 36 production) gives the expected status and target and lands on a 200 in one hop; the held-back `/testimonials` → 302 | `URL_REDIRECT_MAPPING.md` §3 |
| Responsive screenshots (final production build) | `node scripts/capture.mjs --block-third-party` | 140 captures (20 URLs × 7 widths: 360, 390, 430, 768, 1024, 1440, 1920): **no horizontal overflow, exactly one H1 everywhere**; the only failed request is gtag.js, which the run blocked on purpose | `docs/evidence/redesign/` (46 curated images + diagnostics) |

### Re-run after the owner's text removal (18 Dec 2026, later)

**What was removed** (at the owner's request):
- the footer disclaimer;
- the "not a diagnosis" box;
- the Naturopathy safety section;
- the Contact "Not for emergencies" box;
- 4 reviewer notes.

The two CSS rules this left unused were also deleted.

**Re-run on the changed code:**
- `npm test`: 35/35.
- html-validate: 0 errors (22 preview and 21 production files).
- Release dry run: 9/9.
  - About and Naturopathy were compared line by line with the previous production output.
  - Only the removed text and the new stylesheet name changed.
- axe-core: 0 violations (44 preview and 24 production page/width combinations).
- Keyboard: 12/12 on both builds.
- Form E2E: **the first run failed**, then a full re-run passed **11/11**.
  - The failure was in scenario 2: the success screen did not appear within 15 s.
  - The server log shows the request was accepted and delivered to the test inbox.
  - A one-scenario replay showed the success screen, and the full re-run passed. **The cause was not found.**
- Analytics failure: 3/3.
- GA privacy: 11/11 (one run, not three).
- Evidence screenshots re-captured: 28 diagnostics entries, no overflow, one H1 each.

**Not re-run:** Lighthouse, the route and redirect sweep, and the full 140-capture sweep.

### Re-run after removing every em dash (18 Dec 2026, later still)

All 157 em dashes in the website source were replaced, and the build now checks for them:
- **Where they were:** page copy, FAQ answers, preview banners, `robots.txt` and the comments in `_headers`, `_redirects`, the two JS bundles and the server code.
- **What replaced them:** commas, colons, full stops or brackets, and a hyphen in two code comments. No visible text uses a hyphen in place of an em dash.
- **Unchanged:** testimonial quotes contained none, so they are still word for word. En dashes were kept at this stage (the owner then asked for those to change too: see the next re-run).
- **New guard:** every build scans all text output and fails on an em dash. A new release-gate test proves it.

**Re-run:**
- `npm test`: **36/36**, including the new test.
- Em dashes in the built site: 0 (preview and production). En dashes still present at this stage: 352.
- html-validate: 0 errors (22 preview and 21 production files).
- Release dry run: 9/9.
- axe-core: 0 violations (44 preview and 24 production page/width combinations).
- Keyboard: 12/12 on both builds.
- Form E2E: 11/11.
- Analytics failure: 3/3.
- GA privacy: 11/11 (one run).
- Evidence screenshots re-captured: 28 diagnostics entries, no overflow, one H1 each.

**Not re-run:**
- Lighthouse;
- the route and redirect sweep;
- the full 140-capture sweep.

### Re-run after changing every en dash to a hyphen (18 Dec 2026, latest)

The owner then asked for en dashes to go as well. All 75 in the website source became plain hyphens, with the spacing kept:
- **Where they were:**
  - the separator in page titles (" - Har’s Wellness") and in the generic titles sent to GA;
  - time and day ranges ("Mon-Sat, 9 am - 8 pm"), "Velachery-Tambaram Main Road" and "© 2025-2026";
  - the logo's alt text and the web app manifest name;
  - number ranges in the PCOS and chemical-peel copy, and citation page ranges;
  - two build messages and a few code comments.
- **Share image:** `og-hars-wellness.jpg` had the opening hours drawn into it with en dashes. It was regenerated with `tools/scripts/optimize-images.mjs` (brand fonts) and now reads "Mon-Sat 9 am-8 pm", checked by eye. Every other generated image came out byte-identical, so only that file changed.
- **Unchanged:** testimonial quotes contained none, so they are still word for word. No other dash-like character (figure dash, minus sign, horizontal bar, non-breaking hyphen) is used anywhere.
- **Guard extended:** every build now fails on an en dash as well as an em dash (the character or its HTML entity) in any text output. The release-gate test runs once for each dash.

**Re-run:**
- `npm test`: **37/37**, including both dash tests.
- En dashes and em dashes in the built site: 0 (preview and production).
- html-validate: 0 errors (22 preview and 21 production files).
- Release dry run: 9/9.
- axe-core: 0 violations (44 preview and 24 production page/width combinations).
- Keyboard: 12/12 on both builds.
- Form E2E: 11/11.
- Analytics failure: 3/3.
- GA privacy: 11/11 (one run). Page titles now reach GA with the hyphen, for example "Service page B - Har’s Wellness".
- The production simulation serves the new share image (compared byte for byte).
- Evidence screenshots re-captured: 28 diagnostics entries, no overflow, one H1 each.

**Not re-run:**
- Lighthouse;
- the route and redirect sweep;
- the full 140-capture sweep.

## 2. Unit, API and release-gate tests (`tests/`)

- **Enquiry rules (7):**
  - Indian mobile formats accepted and invalid ones rejected;
  - control and bidi characters stripped;
  - Tamil names and initials allowed;
  - one helpful message per problem;
  - over-long notes and markup refused.
- **Enquiry API (20):**
  - methods, origin, content type, malformed JSON and oversized bodies refused;
  - the honeypot is an error, never a fake success;
  - a submission faster than a person can type is refused;
  - 422 with messages for invalid fields;
  - **no delivery configured → 503, nothing sent**;
  - exactly one signed delivery, then success with a reference;
  - retries return the same reference without re-sending, and identical content under a new key is a duplicate;
  - provider failure → 502, never success;
  - provider timeout → "uncertain", never success, and a retry reuses the reference and provider idempotency key;
  - Resend request shape, with **no personal data in the subject**;
  - two channels: success if one confirms;
  - rate limits (5 per IP per 10 min; 3 per phone per hour);
  - no-JS posts redirect to the right result page;
  - **logs contain neither the name nor the phone number**;
  - the "found via" label is delivered.
- **Release gates (10):** each runs a real production build of a temporary copy:
  - **an em dash or an en dash anywhere in the built site → blocked** (house style; one test for each; checks every HTML, JS, CSS, text and config file);
  - all approved by the practitioner → builds, names the reviewer (visible line and JSON-LD) and holds back testimonials with a 302;
  - pending pages → blocked;
  - Home, Contact or Privacy unapproved → blocked;
  - a **clinical page approved by someone else → blocked**;
  - **a "DRY RUN" approval → blocked**;
  - a **future approval date → blocked**;
  - **testimonials without recorded consent → blocked**;
  - on Cloudflare Pages, **a non-`main` branch always builds as a preview**: every page noindex, robots Disallow, no GA ID, no GA in the CSP. `main` builds the real production site.

## 3. Enquiry form end to end (Chrome + Pages emulator + signed sink)

| # | Scenario | Result |
|---|---|---|
| 1 | Empty submission: accessible error summary (focused), nothing sent | Pass |
| 2 | Fixing a field clears its error at once | Pass |
| 3 | Valid request: success **only after confirmed delivery**; exactly one message at the clinic; a double tap creates no second message | Pass |
| 4 | Provider failure: honest "not sent" with Call and WhatsApp; details kept; retry succeeds once | Pass |
| 5 | Provider timeout: "could not confirm" (not "not sent"); retry cannot duplicate | Pass |
| 6 | Offline: clear message, nothing lost, works when back online | Pass |
| 7 | Rate limit: friendly explanation | Pass |
| 8 | No JavaScript: the form works and confirms honestly (`/enquiry-received`) | Pass |
| 9 | No JavaScript, invalid number: honest "not sent" page (`/enquiry-problem`) | Pass |
| 10 | Service-page Book link preselects the topic (`?topic=yoga`); the clinic receives "Found us via: Google Business Profile / Maps" | Pass |
| 11 | Measurement events carry only `e`, `g`, `r`, `x`: no names, numbers or notes | Pass |

Also verified separately:
- **Real runtime with no delivery channel:** a server started without any delivery settings returned `503 {"code":"not_configured"}`. The page said "Your request was not sent", kept the details and offered Call and WhatsApp. **There was no false success.**

## 4. Accessibility

- **axe-core: 0 violations** on every page at 390 and 1440 px, with FAQ answers expanded. Two issues found on the way were fixed:
  - the empty corner header of the comparison tables now reads "Compared on";
  - the preview draft banner is now an `aside` landmark.
- **Keyboard (12 checks):**
  - the first Tab reaches the skip link, which has a visible 3 px outline and moves focus to `main`;
  - the mobile menu opens with `aria-expanded`, keeps focus, makes the page behind it inert, closes on Escape and returns focus to the button;
  - the desktop Services disclosure opens with Enter and closes with Escape;
  - FAQ questions open with Enter and close with Space.
- **Contrast:** every text pair computed at 4.94:1 or better (`DESIGN_SYSTEM.md` §1).
- **Target size:** 184 controls measured. All meet the WCAG 2.2 minimum of 24 × 24 px. The consent checkbox was enlarged from 22 to 24 px; its whole label was already clickable.
- **Not done:** screen-reader passes (NVDA, VoiceOver, TalkBack) and testing on real phones. *Recommended before launch:* one VoiceOver pass on iPhone and one TalkBack pass on Android through Home → a service page → Contact → submit.

## 5. Privacy and analytics

- **GA4 (production mode only), 11 checks.** Every analytics hit was answered locally with HTTP 204, so nothing reached Google. The checks:
  - gtag.js loads under the CSP with no violations;
  - the PCOS page is reported as `/service-b` with a neutral title;
  - the external referrer is reduced to its origin;
  - the Contact location carries no topic;
  - no name, number, message, health word, `utm_term`, `utm_content`, `gclid` or `search_term` anywhere;
  - no advertising hosts are contacted;
  - an enquiry is still delivered with analytics running.
- **Leaks found and fixed by this test:**
  1. `utm_term` was passed through in `page_location`.
  2. GA's automatic **site search** read `?q=pcos+symptoms` from the real address bar. Unused URL parameters are now removed before GA loads.
  3. Our `form_start` event collided with GA's automatic event; it was renamed `enquiry_start`.
- **Previews never load GA.** Neither the preview build nor its CSP contains GA, and on Cloudflare a branch preview is forced to build as a preview (release gate 8). GA did not load during any Lighthouse run (no third-party host recorded). In screenshot runs gtag.js was requested but blocked, so no hits were sent.
- **Analytics failure cannot block an enquiry (3 scenarios):**
  1. every analytics request fails (Google and `/api/event` unreachable);
  2. `site.js` fails to load;
  3. the analytics functions throw on every call.

  Each time the visitor saw the confirmed success state, the test inbox held exactly one signed delivery for that reference, and there was no uncaught script error. When `site.js` loaded, the mobile menu still opened.
- **Referral classifier:** 12 cases pass, including both GBP tagging styles, Instagram, YouTube, WhatsApp, Google and AI-assistant referrers, and direct visits.

## 6. Security checks

- The emulator served `_headers`:
  - CSP (with the boot-script hash; GA hosts only in production);
  - HSTS; `X-Content-Type-Options`; `X-Frame-Options: DENY`; `Referrer-Policy`; `Permissions-Policy`; COOP;
  - the Pages default `Access-Control-Allow-Origin` is removed.
- `*.pages.dev` hosts get `X-Robots-Tag: noindex`.
- The enquiry API rules (origin, size, honeypot, timing, validation, rate limits, idempotency, no PII in logs) are covered by the tests above. The event endpoint accepts only allow-listed names and categories, and is limited to 512 bytes.
- No secrets in the repository. `.dev.vars` is git-ignored and `.dev.vars.example` lists keys without values.
- **Not done:** an external scan of the deployed headers (e.g. securityheaders.com) after launch.

## 7. Bugs found by testing and fixed

| Found by | Problem | Fix |
|---|---|---|
| E2E | Beacon bodies unreadable (Blob) | Read with `fetchPostData()` |
| E2E | Stale rate-limit and dedupe state between runs | Random fake phones and IPs per run |
| E2E (no-JS) | **Without JavaScript, the expanded mobile menu in the sticky header covered the form's consent checkbox** | The header is not sticky when JS is off |
| GA check | Three analytics leaks or collisions | See §5 |
| axe | Empty table header; banner outside landmarks | See §4 |
| html-validate | Phone numbers could wrap across lines; ARIA region where a native `section` fits | Non-breaking spaces in the number; `section` elements |
| Lighthouse | One invalid run counted as "0" and hidden by the median | Invalid runs are now recorded, excluded and repeated |
| Emulator | **A live URL held back for sign-off returned 404** | Automatic temporary 302 (`/testimonials` → `/about`) |
| Review of production-mode screenshots | **Approved clinical pages named the doctor as reviewer, whoever approved them** | Attribution now comes from the sign-off record; the production build refuses clinical approvals not in the doctor's name (tests in §2) |
| Content review | Facial-lifting copy implied unstudied benefits | Reworded (`CLINICAL_REVIEW.md`) |
| Analytics-failure check | **If `gtag` threw (e.g. stubbed by a blocker extension), `site.js` stopped before setting up the mobile menu and the privacy opt-out control** | The analytics set-up is wrapped so it can never stop the rest of the script. The check now also asserts that the menu opens and no uncaught error occurs. |
| GA privacy check (its own flakiness) | One check failed once: the test paused a fixed 4 s for gtag.js to arrive from Google, and on a slow fetch the page-view hit had not been sent yet | The test now waits until the hit is actually observed (20 s limit). It then passed 11/11 three times in a row. No data leaked in the failed run. |
| Deployment review | A Cloudflare build of any branch with the release command would have been a production build, with GA, on a `*.pages.dev` preview | The build forces preview mode for non-`main` branches on Cloudflare (gate 8). Every page of a preview build is now noindex. |
| Emulator warnings | Exact redirect rules after splats | Exact rules first |
| Visual QA and target-size measurement | Consent checkbox 22 px. Its clickable label already satisfied WCAG 2.2's "equivalent target" exception, but it was enlarged to 24 px anyway. Also: hero/body misalignment on reading pages; TOC spacing; mobile action-bar label wrapping at 390 px; service hero buttons stacking | Fixed (`DESIGN_SYSTEM.md`) |

## 8. Not tested, or unverifiable here (release blockers in bold)

- **Real enquiry delivery** (Resend e-mail or the clinic's webhook). There are no production credentials. **Live delivery stays unverified until a test enquiry is witnessed arriving at the clinic after deployment**; follow the steps in `DEPLOYMENT_CHECKLIST.md`.
- **Cloudflare bindings in production** (KV `ENQUIRY_KV`, Analytics Engine `EVENTS`): emulated locally only.
- Cloudflare Turnstile (off by default).
- Real devices and browsers other than Chrome (Safari iOS, Firefox, Samsung Internet), and screen readers.
- Google Rich Results Test and the Schema.org validator need the public URL. The build already parses all JSON-LD.
- Field Core Web Vitals (INP in particular).
