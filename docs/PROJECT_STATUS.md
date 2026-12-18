# Project status (continuity file)

**Read this first after any interruption or context compaction.**

- Repo: this repository, branch `redesign/premium-2026`. Committed and pushed to GitHub at the owner's request on 18 Dec 2026, with the GitHub no-reply address as the commit e-mail (set in this clone's `.git/config`). Not merged into `main`.
- Spec: `HARS_WELLNESS_MASTER_PROMPT.md` (untracked owner file, now in `.gitignore` so it can never be committed or deployed) + the owner's pasted brief.
- Live site: Cloudflare Pages project `hars-wellness`, deploys from GitHub `main`. **Never push `main`; never deploy; never change DNS/listings.**

## Current phase

**Built and verified locally. Waiting for the owner: sign-off, business facts, delivery secrets, and explicit approval
to open a pull request or deploy. The branch is committed and pushed to GitHub.** (18 Dec 2026, end of day)

- All 22 pages are built: Home, Contact, About, doctor profile, Services hub, Naturopathy, Aesthetic, Manual facial lifting,
  PCOS lifestyle support, Yoga, Testimonials (consent-gated), FAQ, Knowledge Centre + 5 articles, Privacy, 404, and two
  no-JS enquiry result pages.
- Every page is still `pending` in `src/data/review.mjs`. A production build fails until Home, Contact and Privacy are approved,
  so even an accidental merge cannot publish.
- The documentation set is complete (`docs/README.md` is the index). The 26-part final report is `docs/FINAL_REPORT.md`. The final QA pass ran on the final code: see
  "Verified results".

## What exists

| Area | Files | State |
|---|---|---|
| Build | `scripts/build.mjs`, `package.json` (no deps), `wrangler.jsonc` | Done. Modes: `build` (release, fails while pages await sign-off), `build:release` (`--exclude-pending`; what Cloudflare runs), `build:preview`. On Cloudflare, non-`main` branches always build as previews. Lints: one H1, unique titles/descriptions, links + #fragments resolve, JSON-LD parses, alt/size on images, no inline JS/CSS (CSP), banned-claims scan, testimonial consent gate. Generates sitemap, robots, `_headers` (CSP with boot-script hash), `_redirects` (with fallbacks), webmanifest, 404. |
| Design system | `src/styles/01-06*.css` | Tokens, base, layout (glass header, nav, footer, mobile action bar), components, page and content CSS. 52 KB minified (10 KB gzipped). See `docs/DESIGN_SYSTEM.md`. |
| Templating | `src/lib/{html,layout,components,page-kit,schema,sign-off,icons,enquiry-form}.mjs` | Auto-escaping templates; link registry renders unpublished targets as plain text. |
| Data | `src/site.config.mjs`, `src/data/{faqs,services,navigation,review,testimonials}.mjs` | Single NAP source; 35 FAQs (client + GEO + legacy, rewritten honestly); review register (all pending); testimonials consent `unconfirmed`. |
| Pages built | all 22 (see phase above); shared helpers `src/lib/page-kit.mjs`, citations `src/data/sources.mjs` | All drafts awaiting sign-off; clinical pages need practitioner review (`docs/CLINICAL_REVIEW.md`). |
| Enquiry backend | `functions/api/enquiry.js`, `server/{delivery,store,crypto}.js`, `shared/enquiry-rules.mjs` | Done. Resend and/or signed webhook; 503 when unconfigured; `delivery_uncertain` on timeout; idempotent refs; KV or memory store. |
| Events | `functions/api/event.js`, `src/scripts/site.js` | Whitelisted cookieless counts (Analytics Engine `EVENTS` or KV). GA4 deferred, consent defaults deny ads, health pages redacted via `analyticsPath`. |
| Tests | `tests/*.test.mjs` (35, `npm test`: rules, API, release gates). `tools/scripts/`: `e2e-enquiry.mjs` (11 browser scenarios), `a11y-check.mjs` (axe + keyboard), `ga-privacy-check.mjs` (GA under CSP, hits answered locally), `analytics-failure-check.mjs` (analytics down, missing or throwing), `release-dry-run.mjs` (production build with simulated sign-off in a temp copy), `lighthouse.mjs`, `capture.mjs`; `tools/html-validate.json` | All pass on the final code (18 Dec 2026). Evidence in `docs/evidence/`. |

## Verified results: final code, local, 18 Dec 2026 (details in `docs/TESTING_REPORT.md` and `docs/PERFORMANCE_REPORT.md`)

- `npm test` 35/35. Browser E2E of the form 11/11. Analytics-failure scenarios 3/3. GA privacy 11/11, three runs in a row.
- axe-core: 0 violations (22 pages × 2 widths on the preview, 12 × 2 on production). Keyboard checks 12/12.
- html-validate: 0 errors (22 preview and 21 production files).
- Every redirect rule (34 preview, 36 production) lands on a 200 in one hop. 140 captures at 7 widths: no overflow, one H1 each.
- Lighthouse (lab, local production-mode build, 3 runs, median):
  - mobile Perf 97–100 (no run below 90), LCP 0.80–0.83 s, CLS 0;
  - desktop 100;
  - A11y, BP and SEO 100 in every run;
  - 88–113 KB per page.
  - Not field data. The machine was under other load; an earlier quieter run gave 100 everywhere.
- Release dry run 9/9.
- **Re-run after the 18 Dec text removal** (details in `TESTING_REPORT.md` §1):
  - `npm test` 35/35; html-validate 0 errors; release dry run 9/9;
  - axe 0 violations and keyboard 12/12 on both builds;
  - form E2E 11/11 on the second run (the first run failed once; see the report);
  - analytics-failure 3/3; GA privacy 11/11 (one run);
  - evidence screenshots re-captured.

  Lighthouse and the redirect sweep were not re-run.
- **Re-run after removing every em dash** (details in `TESTING_REPORT.md` §1):
  - `npm test` **36/36**, including the new no-em-dash test;
  - 0 em dashes in either build; html-validate 0 errors; release dry run 9/9;
  - axe 0 violations and keyboard 12/12 on both builds;
  - form E2E 11/11; analytics-failure 3/3; GA privacy 11/11 (one run);
  - evidence screenshots re-captured.

  Lighthouse and the redirect sweep were not re-run.
- **Re-run after changing every en dash to a hyphen (latest code)** (details in `TESTING_REPORT.md` §1):
  - `npm test` **37/37**, including the new no-en-dash test;
  - 0 en dashes and 0 em dashes in either build; html-validate 0 errors; release dry run 9/9;
  - axe 0 violations and keyboard 12/12 on both builds;
  - form E2E 11/11; analytics-failure 3/3; GA privacy 11/11 (one run);
  - share image regenerated; evidence screenshots re-captured.

  Lighthouse and the redirect sweep were not re-run.
- **Not verified:** live delivery to the clinic (no credentials), real devices and screen readers, field Core Web Vitals,
  and anything on the live site (nothing deployed).

## Decisions log

| Date | Decision | Reason |
|---|---|---|
| 2026-12-18 | Keep static HTML on Cloudflare Pages; add zero-dep Node build to `dist/` | Matches hosting, no framework migration, stops docs/tooling being deployed |
| 2026-12-18 | Form backend = Cloudflare Pages Function with Resend or signed webhook transport | PHP cannot run on Pages; secrets stay server-side |
| 2026-12-18 | QA tooling isolated in `tools/` | Production build has no dependencies to install or break |
| 2026-12-18 | Remove Elfsight popup, Tawk.to, Google Ads tag; keep GA4 hardened + deferred behind a config switch | Spec: avoid ad pixels and intrusive widgets; Tawk already broken; GA4 continuity for 30/60-day comparison |
| 2026-12-18 | Use only the doctor portrait and logo as imagery | Only authentic assets available; illustrations are stock/AI |
| 2026-12-18 | Testimonials consent-gated (preview only until permission confirmed) | Spec requires permission-cleared testimonials |
| 2026-12-18 | Clinical pages carry review status; production build gates on practitioner sign-off | Spec requires sign-off before public release |
| 2026-12-18 | Fonts: Figtree variable (body) + Newsreader 500 (headings), self-hosted, ~44 KB total | One variable sans + restrained serif per spec |
| 2026-12-18 | `wrangler.jsonc` with `pages_build_output_dir: ./dist` | If the Pages build command is not updated, the deploy fails (no `dist/`) instead of publishing the repo root |
| 2026-12-18 | Timeout at the provider = `delivery_uncertain` ("could not confirm"), ref derived from idempotency key | A timed-out request may still arrive; "not sent" would be false; retries reuse the provider idempotency key |
| 2026-12-18 | GA4 consent defaults: ad_storage/ad_user_data/ad_personalization denied | Stops doubleclick / ga-audiences calls seen in testing; no advertising use of visitor data |
| 2026-12-18 | `HARS_WELLNESS_MASTER_PROMPT.md` added to `.gitignore` | Client brief must never be committed or deployed by accident |
| 2026-12-18 | Enquiries carry a coarse "found us via" category (from first-party referral classification) | Lets the clinic see whether GBP/Maps produces enquiries without any tracking IDs |
| 2026-12-18 | "Book" links pass `?topic=` to preselect the enquiry topic | Fewer taps; topic never reaches analytics |
| 2026-12-18 | GA4 only in production builds | Previews (local, pages.dev) never send hits to the live property |
| 2026-12-18 | Before GA loads, unused query parameters are removed from the address bar; only utm_source/medium/campaign/id kept in page_location | GA site search read `?q=pcos+symptoms` from the real URL; utm_term can carry health keywords |
| 2026-12-18 | Own event `form_start` renamed `enquiry_start` | Collided with GA4's automatic `form_start` |
| 2026-12-18 | No FAQ rich-result expectations; FAQPage JSON-LD only on /faq where Q&A is visible | Google retired FAQ rich results (Search changelog, 7 May 2026) |
| 2026-12-18 | No llms.txt / special AI files | Google: no special files or markup needed for AI features |
| 2026-12-18 | No `geo` coordinates in schema until the owner confirms the pin | Spec: never approximate coordinates |
| 2026-12-18 | Reviewer attribution comes from the sign-off record; production refuses clinical approvals not in the practitioner's name, future dates and simulated "DRY RUN" approvals; approved clinical service pages show a visible "Reviewed by … · Last reviewed …" line matching JSON-LD | Earlier code named the practitioner on any approval (false attribution risk); schema must match visible content |
| 2026-12-18 | Live URLs held back for sign-off get a temporary 302 (e.g. `/testimonials` → `/about`) | A held-back live URL returned 404 in release builds |
| 2026-12-18 | Facial-lifting copy: only relaxation is presented as studied (Hatayama 2008); "less tension / more defined" labelled as client descriptions not measured in studies | Client benefit list had no supporting evidence |
| 2026-12-18 | On Cloudflare (`CF_PAGES=1`) any branch other than `main` (`PRODUCTION_BRANCH`) builds as a preview; every page of a preview build is noindex | One build command (`build:release`) serves all branches, so branch previews would otherwise be production builds with GA on `*.pages.dev` |
| 2026-12-18 | GA set-up in `site.js` wrapped in try/catch | The analytics-failure check showed a throwing `gtag` stopped `site.js` before the mobile menu was set up |
| 2026-12-18 | Logo served as palette PNG only (WebP variants dropped) | The PNG is less than half the size of the WebP for this flat-colour logo; the WebPs were unused |
| 2026-12-18 | Consent checkbox 24 × 24 px | Measured target sizes; meets the WCAG 2.2 minimum without relying on the label exception |
| 2026-12-18 | Recommend e-mail via Resend for delivery; document that Google Apps Script cannot verify the webhook signature | Apps Script cannot read request headers |
| 2026-12-18 | Removed: the footer disclaimer, the "not a diagnosis" box (Naturopathy, PCOS, 5 guides), the Naturopathy "Working safely alongside your doctor" section, the Contact "Not for emergencies" box, and the 4 reviewer notes on the doctor profile and Naturopathy | Owner's instruction. The open questions stay in `CLINICAL_REVIEW.md` §2. `medicalNote()`, `.notice--medical` and `.footer-disclaimer` deleted as unused. The other 10 reviewer notes (About, Aesthetic, Manual facial lifting, Yoga, Testimonials, Privacy) are unchanged |
| 2026-12-18 | No em dashes anywhere on the site: all 157 replaced (commas, colons, full stops, brackets; a hyphen only in two code comments). Every build fails if one reaches any output file (test in `tests/build-gates.test.mjs`) | Owner's instruction. The build check stops them returning in future edits. En dashes were kept at first (not requested); see the next row |
| 2026-12-18 | No en dashes either: all 75 changed to plain hyphens with the spacing kept ("9 am - 8 pm", "Mon-Sat", "Privacy Notice - Har’s Wellness"). The share image was regenerated because it had the hours drawn in with en dashes. The build check and its test now cover both dashes | Owner's instruction, following the em dash change |
| 2026-12-18 | Committed in two commits (the old site moved to `legacy/`, then the rebuild) and pushed `redesign/premium-2026` to GitHub. `main` untouched | Owner's instruction. GitHub refused the first push because the commits carried the owner's private e-mail; at the owner's choice they were re-authored with the GitHub no-reply address before pushing |

## Running locally

```
npm run build:preview                       # dist/ with drafts marked + noindex
tools/node_modules/.bin/wrangler pages dev --port 8788 --ip 127.0.0.1   # site + Functions + _headers/_redirects
node tools/scripts/webhook-sink.mjs --port=8799 --secret=<ENQUIRY_WEBHOOK_SECRET> --out=<file>   # test inbox
npm test                                    # unit + API tests
(cd tools && node scripts/e2e-enquiry.mjs)  # browser E2E (needs both servers)
```
`.dev.vars` (gitignored) points delivery at the local sink.

## Next actions (end of 18 Dec 2026)

**Owner** (details in `docs/DEPLOYMENT_CHECKLIST.md`):
1. Review the preview (`npm run dev` → http://127.0.0.1:8788) and answer the open questions in `docs/CLINICAL_REVIEW.md` §2.
   - Topics: hours, services, fees, qualifications, Maps pin, public e-mail.
   - Most pages also show them as "To confirm" notes. The doctor profile and Naturopathy no longer do.
2. Dr. Thamaraiselvi P: clinical sign-off using `docs/CLINICAL_REVIEW.md`, recorded in `src/data/review.mjs`.
3. Choose the delivery channel (Resend recommended) and set the Production secrets and bindings in Cloudflare.
4. Testimonial consent (optional), the www → apex redirect rule, and the Elfsight/Tawk lead exports.
5. The evidence images (17 MB of baseline PNG, 6.5 MB of redesign WebP) were committed with the branch on 18 Dec 2026. If the repository should stay small, decide whether to remove them in a later commit (they would stay in the history).

**Claude (only on explicit request):** open a pull request from `redesign/premium-2026` (committed and pushed on 18 Dec 2026). Never
push `main` or deploy without the owner's go-ahead. After launch: the live checks in `DEPLOYMENT_CHECKLIST.md` §5, the
Lighthouse re-run, and the 30/60-day reviews in `MEASUREMENT_PLAN.md`.

Local servers started in this session and left running for the owner's review:
- wrangler preview on :8788 (task `bb81ylpwp`);
- the webhook test inbox on :8799 (`bz280otco`): the preview form delivers here, and nothing reaches the clinic;
- the production simulation on :8790 (`bw66g2hbj`): a temporary build with simulated approvals. **Never deploy it.**

Stop them when they are no longer needed.
