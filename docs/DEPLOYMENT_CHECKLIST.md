# Deployment checklist

**Nothing in this checklist has been done, except pushing the branch.** At the owner's request, Claude committed the redesign and pushed the `redesign/premium-2026` branch to GitHub on 18 Dec 2026. Claude has not opened a pull request, merged into `main`, deployed, changed DNS or edited any listing. Each step below is for the owner, or for Claude **only with the owner's explicit approval at that time**.

**How the live site deploys:** Cloudflare Pages project `hars-wellness` builds from GitHub `main`, so **pushing to `main` publishes to https://harswellness.in.** The redesign is on the branch `redesign/premium-2026`, pushed to GitHub on 18 Dec 2026 and not merged.

## 0. Safety nets already built in

| Situation | What happens |
|---|---|
| Home, Contact or Privacy not yet approved in `src/data/review.mjs` | The production build **fails**. Cloudflare keeps the current site live. |
| Any other page still pending | `npm run build:release` leaves it, and every link to it, out of the release. A live URL that is held back gets a temporary 302 (e.g. `/testimonials` → `/about`). |
| A clinical page approved by anyone but Dr. Thamaraiselvi P, a future date, or a simulated "DRY RUN" | The build fails. |
| Testimonials without recorded consent | The build fails if Testimonials is approved. While it stays pending, it is held back. |
| A non-`main` branch built on Cloudflare (`*.pages.dev` previews) | Built as a **preview**: every page noindex, robots.txt Disallow, draft banners, **no GA4**. `*.pages.dev` also sends `X-Robots-Tag: noindex`. |
| No delivery channel configured | The form says plainly that the request was **not sent** and offers Call and WhatsApp. It never shows a false success. |

## 1. Owner confirmations: blocking

- [ ] **Clinical sign-off** by Dr. Thamaraiselvi P for each clinical page.
  - Read the preview; resolve the questions in `docs/CLINICAL_REVIEW.md` §2.
  - Record `{ status: 'approved', by: 'Dr. Thamaraiselvi P', on: 'YYYY-MM-DD' }` in `src/data/review.mjs`.
- [ ] **Business pages** approved by the owner: Home, Contact, About, Privacy, FAQ, Services, Knowledge Centre.
- [ ] **Business facts** (`src/site.config.mjs`; every "To confirm" note in the preview):
  - hours (Mon–Sat 9 am–8 pm, Sunday closed?);
  - phone and WhatsApp number;
  - public e-mail;
  - address and landmark;
  - **the Google Maps destination** (is the pin the entrance?);
  - qualifications as displayed;
  - fees, if they are to be shown;
  - which services are actually offered (HW-040).
- [ ] **Privacy notice:** who receives enquiries, how long they are kept, and the contact for deletion requests.
- [ ] **Enquiry delivery:** choose e-mail via Resend (**recommended**; its request format is covered by the tests), a signed webhook, or both (success if either confirms).
  - A webhook receiver should check the `X-HW-Signature` header.
  - **Google Apps Script cannot read request headers**, so it cannot check the signature. If Apps Script is used anyway, its URL must stay secret (it is stored only as a Cloudflare secret).
  - Delivery to Resend or any real webhook has **not been tested** here; only the local signed test inbox has. The witnessed test enquiry in §5 is the proof.
- [ ] **Testimonials (optional):** written consent for each one. In `src/data/testimonials.mjs`, set `consent: 'confirmed'` and `consentRecord` to where the consent is kept. Otherwise leave the page pending and it stays out of the release.
- [ ] Export any leads still held in **Elfsight** and **Tawk.to** before they are removed (HW-003, HW-004).

## 2. Cloudflare Pages settings (dashboard; owner)

**Settings → Build:**

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npm run build:release` |
| Build output directory | `dist` (also set in `wrangler.jsonc`) |
| Root directory | *(repository root)* |
| Environment variable `NODE_VERSION` | `22` (any version ≥ 20) |

The build has **no dependencies to install**. `tools/` (QA only) is never used by the Pages build.

**Settings → Variables and secrets:** Production. Preview should get **none of these**, or test-inbox values only.

| Key | Type | Required | Notes |
|---|---|---|---|
| `RESEND_API_KEY` | Secret | for e-mail | From resend.com, with the sending domain verified |
| `ENQUIRY_FROM` | Text | for e-mail | e.g. `Website <enquiries@harswellness.in>` (must be a verified domain) |
| `ENQUIRY_TO` | Text | for e-mail | Clinic inbox(es), comma-separated |
| `ENQUIRY_WEBHOOK_URL` | Secret | for webhook | HTTPS endpoint |
| `ENQUIRY_WEBHOOK_SECRET` | Secret | for webhook | Long random string. The receiver checks `X-HW-Signature` (HMAC-SHA256 of `timestamp.body`) and `X-HW-Timestamp`. |
| `ENQUIRY_HASH_SECRET` | Secret | recommended | Long random string, used to scramble phone numbers and IP addresses in storage keys. Without it, the webhook secret or Resend key is reused. |
| `ALLOWED_ORIGINS` | Text | no | Extra origins allowed to post the form. The site's own origin is always allowed. |
| `ENQUIRY_DELIVERY_TIMEOUT_MS` | Text | no | How long to wait for the provider: default 8000, allowed 1000–10000. After that the visitor sees "could not confirm", never "sent". |
| `TURNSTILE_SECRET_KEY` + `TURNSTILE_SITE_KEY` (build-time) | Secret / Text | no | Only if spam appears. It adds a Cloudflare challenge to the form. |

Values never go in the repository. `.dev.vars.example` lists the same keys without values.

**Settings → Bindings** (recommended):

| Binding | Type | Why |
|---|---|---|
| `ENQUIRY_KV` | KV namespace | Makes rate limits, duplicate protection and retry references hold across Cloudflare's servers. Without it they live in memory per instance, which is weaker. |
| `EVENTS` | Workers Analytics Engine dataset | Stores the cookieless first-party counts (calls, WhatsApp, directions, enquiries). Without it they fall back to daily counters in `ENQUIRY_KV`. |

## 3. Domain (dashboard; owner)

- [ ] **Rules → Redirect Rules:** `www.harswellness.in/*` → `https://harswellness.in/${1}`, 301, preserving the query string (HW-011).
- [ ] Optional: turn off **Scrape Shield → Email Address Obfuscation**. The site already wraps the address in `<!--email_off-->`, so this is not required.
- **Do not change DNS records.** Nothing in this release needs a DNS change.

## 4. Release (owner approves each step)

1. [ ] Locally: `npm test`, then `npm run build:release`. Read which pages it says are held back.
2. [ ] Push the branch (done on 18 Dec 2026) and open a pull request (not done yet). Cloudflare builds a **preview** deployment (noindex, no GA) once the build command and output directory from §2 are saved. Until then, expect branch builds to fail without publishing anything, because the repository has no `dist/`. Check the preview on the phone: Home, a service page, Contact.
3. [ ] Set the Production variables, bindings and build settings (§2) **before** merging.
4. [ ] Merge to `main`. This publishes the site.
5. [ ] Go through §5 straight away.

## 5. After deployment (same day)

- [ ] **Witness one real enquiry.**
  - Send a request from a phone: name "TEST – please ignore", topic "Something else", the owner's own number.
  - Confirm it arrives at the clinic inbox or webhook with the same `HW-XXXXXX` reference the page showed.
  - Record date, time and witness in `docs/PROJECT_STATUS.md`.
  - **Until then, live delivery is unverified.**
- [ ] Call, WhatsApp and Directions open correctly on Android and iPhone.
- [ ] Check the deployment from a terminal:
  - `curl -sI https://harswellness.in/ | grep -iE 'content-security|strict-transport|x-frame'`;
  - `curl -sI https://harswellness.in/naturopathy.html` → 308;
  - `curl -sI https://harswellness.in/nope` → 404;
  - `curl -sI https://hars-wellness.pages.dev/ | grep -i x-robots` → `noindex` (HW-034, HW-042);
  - `curl -sI https://www.harswellness.in/` → 301 to the apex.
- [ ] `https://harswellness.in/robots.txt` allows crawling, and `/sitemap.xml` lists only published pages.
- [ ] **GA4 → Realtime:** your visit appears. The PCOS page shows as `/service-b` and the five Knowledge Centre articles as `/guide-1` … `/guide-5`. No names or numbers appear anywhere. Then apply the admin settings in `docs/MEASUREMENT_PLAN.md` §3.
- [ ] **Search Console:**
  - submit `https://harswellness.in/sitemap.xml`;
  - URL Inspection → request indexing for Home, Contact, Naturopathy and Aesthetic;
  - Removals → the old testimonial lab-report image URL (HW-017).
- [ ] **Google Business Profile** (owner, in the GBP dashboard): website and appointment links with the tags from `docs/SEO_GEO_AEO_STRATEGY.md` §6, plus the rest of the checklist there.
- [ ] Lighthouse on the live URL, three runs each for mobile and desktop (`docs/PERFORMANCE_REPORT.md` §4). Rich Results Test on Home and the PCOS guide. External header scan.

## 6. Rollback

- **Fastest:** Cloudflare Pages → `hars-wellness` → Deployments → the previous production deployment → **Rollback to this deployment**. It is instant and needs no code change.
- **Code:** revert the merge commit on `main` and push. Cloudflare rebuilds the previous version.
- **Caution:** the previous site's contact form is broken (HW-001: every submission fails). Before rolling back for anything other than an outage, consider fixing forward. If you do roll back, tell enquirers to call or WhatsApp.
- The old site is preserved in `legacy/` (moved, not deleted) and in Git history.

## 7. After launch

- Week 1: daily look at enquiries received against first-party counts (`docs/MEASUREMENT_PLAN.md` §6).
- Days 30 and 60: the reviews in `MEASUREMENT_PLAN.md` §7. Compare with the baseline in `PERFORMANCE_REPORT.md` and with GBP Insights.
