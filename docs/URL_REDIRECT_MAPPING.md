# URL and redirect mapping (routes)

Every public URL is listed with its old URL, intent, title, H1, internal links and redirect status. The tables are generated from the production-mode dry-run build of 18 Dec 2026, so titles and H1s match the built pages exactly.

**Canonical form:** `https://harswellness.in/<path>`, with no trailing slash and no `.html`. Every page declares its canonical URL.

Clean URLs are served by Cloudflare Pages itself, and both cases were checked in `wrangler pages dev`:
- `/<page>.html` → **308** → `/<page>`
- `/<page>/` → **308** → `/<page>`

## 1. Routes

"Internal links in / out" counts the distinct internal pages that link *to* the URL and that it links *to*. These include the navigation and footer, so most pages get 20. The articles are reached through the Knowledge Centre, the related-article cards and the service pages.

| Final URL | Old URL(s) and redirect status | Intent | Title | H1 | Internal links in / out | Indexing |
|---|---|---|---|---|---|---|
| `/` | `/` (kept) | Brand + local: “naturopathy clinic Pallikaranai”, “naturopathy and aesthetic clinic Chennai” | Naturopathy & Aesthetic Clinic in Pallikaranai, Chennai - Har’s Wellness | Naturopathy & aesthetic clinic in Pallikaranai, Chennai - Natural care. Healthy skin. Holistic wellness. | 20 / 17 | index |
| `/contact` | `/contact`, `/contact.html` (308, Pages) | Transactional: call, WhatsApp, directions, enquiry | Contact & Book an Appointment - Har’s Wellness, Pallikaranai | Contact and appointments | 20 / 14 | index |
| `/about` | `/about`, `/about.html` (308) | Trust: who runs the clinic, principles, visiting | About Har’s Wellness - Naturopathy & Aesthetic Clinic, Pallikaranai | About Har’s Wellness | 20 / 14 | index |
| `/dr-thamaraiselvi` | new; `/doctors(.html)`, `/doctor` → 301 | E-E-A-T: practitioner credentials | Dr. Thamaraiselvi P, BNYS - Naturopathy Doctor | Har’s Wellness | Dr. Thamaraiselvi P | 20 / 14 | index |
| `/services` | new; `/departments*`, `/service-details*` → 301 | Hub: choose a service | Services: Naturopathy, Yoga, PCOS & Facial Care - Har’s Wellness | Services at Har’s Wellness | 20 / 14 | index |
| `/naturopathy` | `/naturopathy`, `/naturopathy.html` (308) | Commercial local: “naturopathy clinic in Pallikaranai / Chennai”, therapies | Naturopathy Clinic in Pallikaranai, Chennai - Har’s Wellness | Naturopathy clinic in Pallikaranai, Chennai | 20 / 14 | index |
| `/aesthetic` | `/aesthetic`, `/aesthetic.html` (308) | Commercial local: hydra facial, chemical peel, skin hydration, facial cupping, wart removal | Aesthetic & Skin Care in Pallikaranai, Chennai - Har’s Wellness | Aesthetic and skin care in Pallikaranai, Chennai | 20 / 16 | index |
| `/manual-facial-lifting` | new; `/facial-lifting`, `/face-sculpting-massage` → 301 | Commercial local: “manual facial lifting / face sculpting massage Chennai” | Manual Facial Lifting & Face Sculpting in Pallikaranai - Har’s Wellness | Manual facial lifting and face sculpting massage in Pallikaranai | 20 / 17 | index |
| `/pcos-lifestyle-support` | new; `/pcos`, `/pcos-management`, `/womens-wellness` → 301 | Commercial local: “PCOS lifestyle support / women’s wellness Pallikaranai” | PCOS Lifestyle Support in Pallikaranai, Chennai - Har’s Wellness | PCOS lifestyle support in Pallikaranai, Chennai | 20 / 15 | index |
| `/yoga` | new; `/yoga-and-wellness` → 301 | Commercial local: “yoga classes Pallikaranai” | Yoga Classes in Pallikaranai for Adults & Children - Har’s Wellness | Yoga and wellness sessions in Pallikaranai | 20 / 14 | index |
| `/faq` | new; `/faqs` → 301 | Informational / AEO: direct answers with stable anchors | Frequently Asked Questions - Har’s Wellness, Pallikaranai | Frequently asked questions | 20 / 17 | index |
| `/knowledge-centre` | new; `/blog`, `/blog/*`, `/health-knowledge-centre`, `/knowledge-centre/` → 301 | Hub: guides | Knowledge Centre: PCOS and Facial Care Guides - Har’s Wellness | Knowledge Centre | 20 / 19 | index |
| `/knowledge-centre/pcos-guide` | new | Informational: PCOS symptoms, diagnosis, lifestyle, pregnancy | PCOS Guide: Symptoms, Diagnosis, Lifestyle & Pregnancy - Har’s Wellness | PCOS: symptoms, causes, lifestyle and when to see a doctor | 4 / 16 | index |
| `/knowledge-centre/manual-facial-lifting-guide` | new | Informational pillar: what facial lifting can and can’t do | Manual Facial Lifting: What It Can and Can’t Do - Har’s Wellness | Manual facial lifting: what it is, what it can do and what it can’t | 9 / 18 | index |
| `/knowledge-centre/facial-lifting-vs-facial-cupping` | new | Informational: comparison (client topic 1) | Manual Facial Lifting vs Facial Cupping: How They Differ - Har’s Wellness | Manual facial lifting vs facial cupping: which is better for you? | 8 / 17 | index |
| `/knowledge-centre/face-sculpting-double-chin` | new | Informational: double chin (client topic 2) | Can Face Sculpting Massage Reduce a Double Chin? - Har’s Wellness | Does face sculpting massage help reduce a double chin? | 5 / 17 | index |
| `/knowledge-centre/facial-massage-after-30` | new | Informational: after 30 (client topic 3) | Facial Massage After 30: Realistic Benefits and Limits - Har’s Wellness | Natural face lifting after 30: what facial massage can and can’t do | 4 / 17 | index |
| `/privacy` | new; `/privacy-policy`, `/terms(.html)` → 301 | Legal: privacy notice | Privacy Notice - Har’s Wellness | Privacy notice | 20 / 14 | index |
| `/404` | — | Utility (HTTP 404, noindex) | Page not found - Har’s Wellness | Sorry, we can’t find that page | 0 / 14 | noindex |
| `/enquiry-received` | — | Utility: no-JS form result (noindex, not in sitemap) | Request received - Har’s Wellness | Request received | 0 / 14 | noindex |
| `/enquiry-problem` | — | Utility: no-JS form result (noindex, not in sitemap) | Request not sent - Har’s Wellness | Your request was not sent | 0 / 14 | noindex |
| `/testimonials` | `/testimonials`, `/testimonials.html`: kept. **While held back for consent, a temporary 302 → `/about`.** | Trust: patient stories (consent-gated) | Patient Stories - Har’s Wellness, Pallikaranai | Patient stories | — | held back in release |

## 2. Redirects (`dist/_redirects`, generated by `scripts/build.mjs`)

Every old template URL and common variant gets a **301** to the closest current page. Each rule lists fallbacks: if its target is held back for sign-off, the redirect goes to the next published page, so no redirect ever lands on a 404.

URLs that are live **today** (`/about`, `/naturopathy`, `/aesthetic`, `/testimonials`) can be held back in a release. In that case they get a **302**, a temporary redirect, so search engines keep the original URL. The 302 disappears automatically once the page is approved.

Exact paths come first and patterns (`*`) last. Cloudflare treats exact rules placed after a pattern as dynamic, which is slower and counts toward the 100-rule dynamic limit.

The table below is from the dry run, where only `/testimonials` is held back:

| Old URL | Target | Status | Why |
|---|---|---|---|
| `/testimonials` | `/about` | 302 | held back until consent (temporary) |
| `/testimonials.html` | `/about` | 302 | held back until consent (temporary) |
| `/doctors` | `/dr-thamaraiselvi` | 301 | template page |
| `/doctors.html` | `/dr-thamaraiselvi` | 301 | template page |
| `/departments` | `/services` | 301 | template page |
| `/departments.html` | `/services` | 301 | template page |
| `/department-details` | `/services` | 301 | template page |
| `/department-details.html` | `/services` | 301 | template page |
| `/service-details` | `/services` | 301 | template page |
| `/service-details.html` | `/services` | 301 | template page |
| `/appointment` | `/contact` | 301 | template booking page → enquiry |
| `/appointment.html` | `/contact` | 301 | template booking page → enquiry |
| `/gallery` | `/about` | 301 | template gallery (no authentic photos) |
| `/gallery.html` | `/about` | 301 | template gallery (no authentic photos) |
| `/terms` | `/privacy` | 301 | no terms page; privacy covers data use |
| `/terms.html` | `/privacy` | 301 | no terms page; privacy covers data use |
| `/privacy-policy` | `/privacy` | 301 | common guess |
| `/starter-page` | `/` | 301 | template |
| `/starter-page.html` | `/` | 301 | template |
| `/blog` | `/knowledge-centre` | 301 | common guess |
| `/knowledge-centre/` | `/knowledge-centre` | 301 | one canonical form (no trailing slash) |
| `/health-knowledge-centre` | `/knowledge-centre` | 301 | variant |
| `/contact.php` | `/contact` | 301 | old PHP form endpoint |
| `/home` | `/` | 301 | variant |
| `/index` | `/` | 301 | variant |
| `/womens-wellness` | `/pcos-lifestyle-support` | 301 | topic alias |
| `/pcos` | `/pcos-lifestyle-support` | 301 | topic alias |
| `/pcos-management` | `/pcos-lifestyle-support` | 301 | topic alias |
| `/face-sculpting-massage` | `/manual-facial-lifting` | 301 | topic alias |
| `/facial-lifting` | `/manual-facial-lifting` | 301 | topic alias |
| `/yoga-and-wellness` | `/yoga` | 301 | topic alias |
| `/doctor` | `/dr-thamaraiselvi` | 301 | variant |
| `/faqs` | `/faq` | 301 | variant |
| `/MediNest/*` | `/` | 301 | template folder |
| `/blog/*` | `/knowledge-centre` | 301 | common guess |
| `/forms/*` | `/contact` | 301 | old PHP form folder (source was downloadable) |

## 3. Verification (local Pages emulator, 18 Dec 2026)

- All 21 built pages → 200. An unknown URL → **404** with the custom page; the old site's soft 404 (homepage with 200) is fixed.
- All legacy `.html` URLs (`/index.html`, `/about.html`, `/naturopathy.html`, `/aesthetic.html`, `/contact.html`, `/testimonials.html`) → one 308 hop → 200.
- Every redirect above was requested and reached a 200 page in **one hop**. There are no chains or loops; for example, `/knowledge-centre/` → 301 → `/knowledge-centre` → 200.
- Query strings survive: `/naturopathy?utm_source=gbp` → 200 with the parameter intact.
- The temporary `/testimonials` → `/about` 302 is verified in the dry-run output and by `tools/scripts/release-dry-run.mjs`.

## 4. Outside the repository (owner / Cloudflare dashboard)

| Item | Action | Issue |
|---|---|---|
| `www.harswellness.in` serves a duplicate site with 200 | Cloudflare → Rules → Redirect Rules: `www.harswellness.in/*` → `https://harswellness.in/${1}` (301), preserving the query string | HW-011 |
| `hars-wellness.pages.dev` and preview URLs are indexable today | The new `_headers` sends `X-Robots-Tag: noindex` on `*.pages.dev`, which takes effect with the first deployment. Optionally, enable Cloudflare Access on previews. | HW-034, HW-042 |
| Search Console | After launch: submit `https://harswellness.in/sitemap.xml` and use URL Inspection on Home, Contact and the service pages. Watch Pages → "Not found (404)" and "Page with redirect" for two weeks. | — |
