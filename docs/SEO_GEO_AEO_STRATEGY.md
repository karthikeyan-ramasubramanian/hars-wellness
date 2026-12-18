# SEO, local SEO, GEO and AEO strategy

**Goal:** people near Pallikaranai who search, or ask an AI assistant, about naturopathy, PCOS lifestyle support, facial treatments or yoga should find Har's Wellness, trust what they read, and call, WhatsApp, get directions or send a request.

Ranking is a means, not the goal. Success is measured as enquiries, calls, direction requests and walk-ins (`MEASUREMENT_PLAN.md`).

**Most of the walk-in problem is probably local** (Google Business Profile and Maps), not the website. See the hypotheses in `PROJECT_AUDIT.md` §2 and the GBP checklist in §6 below.

## 1. Search intent → page

There is one page per intent, with no doorway pages for each locality. The full table, with titles and H1s, is in `URL_REDIRECT_MAPPING.md`.

| Intent (examples) | Page |
|---|---|
| "naturopathy clinic Pallikaranai", "naturopathy doctor near me", "naturopathy Chennai" | `/naturopathy` (service), `/` (brand), `/dr-thamaraiselvi` |
| "PCOS treatment / support Pallikaranai", "women's wellness clinic Chennai" | `/pcos-lifestyle-support` |
| "PCOS symptoms", "can PCOS be managed naturally", "PCOS and pregnancy" | `/knowledge-centre/pcos-guide`, `/faq#pcos-managed-naturally` |
| "manual facial lifting Chennai", "face sculpting massage Pallikaranai", "natural face lift" | `/manual-facial-lifting` |
| "does facial massage work", "facial cupping vs lifting", "double chin massage", "face lifting after 30" | Knowledge Centre guides 2–5 |
| "hydra facial / chemical peel / skin care Pallikaranai" | `/aesthetic` (sections with anchors) |
| "yoga classes Pallikaranai", "yoga for kids Pallikaranai" | `/yoga` |
| "Har's Wellness", "Har's Wellness contact / timings / location" | `/`, `/contact` |

## 2. On-page and technical SEO (built in, and enforced by the build)

- **Unique title and description on every page** (the build fails on duplicates). Titles lead with the service and the locality.
- **Exactly one H1 per page.** H2s are written as the questions people ask where natural.
- **Canonical URLs.** Clean URLs with no trailing slash. `.html` and trailing-slash variants 308 to the canonical. Retired URLs 301 (`URL_REDIRECT_MAPPING.md`).
- **A real 404.** Unknown URLs return HTTP 404; the old site's soft 404 is fixed.
- **`sitemap.xml`** lists only published, indexable pages, with `lastmod` from each page's `updated` date.
- **`robots.txt`** allows all crawlers, blocks `/api/`, and names the sitemap. `*.pages.dev` copies send `X-Robots-Tag: noindex`.
- **Internal links:**
  - service pages ↔ guides ↔ FAQ answers ("read more" links);
  - breadcrumbs on every inner page;
  - a related-guides block on articles;
  - links to unpublished pages are never rendered, which the build checks.
- **Fast and accessible**, which supports both users and crawlers. In lab tests (`PERFORMANCE_REPORT.md`), Performance is 99–100 and LCP is about 0.8 s on mobile. axe found 0 violations.
- **Server-rendered HTML**, so all content is in the page source and readable without JavaScript, which suits crawlers and AI fetchers.
- **Social cards.** Open Graph and Twitter tags on every page, with one shared image.
- **Language:** `lang="en-IN"`.

## 3. Structured data (JSON-LD, one `@graph` per page, built from one business record)

| Node | Where | Notes |
|---|---|---|
| `WebSite`, `MedicalClinic` | every page | Name, address, phone, e-mail, logo, image, opening hours, `areaServed` (nearby localities, to be confirmed by the owner), `sameAs` (Instagram, YouTube) |
| `Person` with `EducationalOccupationalCredential` (BNYS, DCC) | home, doctor profile | Qualification wording to be confirmed |
| `WebPage` subtypes (`AboutPage`, `ContactPage`, `ProfilePage`, `CollectionPage`) + `BreadcrumbList` | per page | Breadcrumbs skip unpublished pages |
| `Service` | each service page | `provider` = the clinic; `areaServed` = Chennai |
| `Article` | guides | `datePublished`, `dateModified` and `reviewedBy` **only after sign-off**, and `reviewedBy` only when the approval is recorded in the doctor's name. Matches the visible "Reviewed by … on …" line. |
| `lastReviewed` / `reviewedBy` | approved clinical service pages | Matches the visible "Reviewed by … · Last reviewed …" line |
| `FAQPage` | `/faq` only | Every question and answer is visible on the page. Google removed FAQ rich results from Search (changelog, 7 May 2026), so expect **no rich result**. The markup is kept because it is valid and matches visible content. FAQ markup is not repeated on service pages. |

**Deliberately omitted:**
- `geo` coordinates: never approximated. They will come from the verified GBP pin.
- `aggregateRating` and `review`: self-serving reviews are not eligible, and no consent exists.
- `priceRange`: no prices are published.
- Medical-condition or "treats X" claims.
- Any `llms.txt` file. Google's guidance says no special files or markup are needed for AI features.

**Validation:** the build parses every JSON-LD block, and the same business record drives the footer, the Contact page and the schema, so the name, address and phone (NAP) cannot drift apart. *Before launch:* run Home, Contact, one service page and one article through Google's Rich Results Test and the Schema.org validator. This needs the public URL; it has not been done.

## 4. GEO and AEO: being quotable by AI assistants and answer engines

What is built in:

1. **Answer first.**
   - Each FAQ opens with a one- or two-sentence direct answer, then the details and a link.
   - Service pages open with an "at a glance" box: what it is, who provides it, where, fees, and how to book.
   - Articles start with key points.
2. **Question-shaped content** for the client's six AI-search questions (`CONTENT_MAPPING.md` §3). Each has a stable anchor, e.g. `/faq#cupping-vs-lifting`, that an assistant can cite precisely.
3. **Entity clarity.**
   - The same clinic name, address with landmark ("above FB Cakes", Velachery-Tambaram Main Road), phone, hours and doctor name appear everywhere, including the schema.
   - A dedicated doctor profile with credentials.
4. **Evidence and trust signals.**
   - Numbered citations to primary sources (WHO, NHS, the 2023 international PCOS guideline, NCCIH, AAD, MedlinePlus).
   - An editorial policy (`/knowledge-centre#editorial-policy`), which includes disclosing the use of writing tools.
   - Reviewer attribution and dates after sign-off.
   - Honest limits ("what it cannot do"), which assistants tend to prefer over promotional text.
5. **Local relevance without doorway pages.** A "nearby areas" FAQ (Medavakkam, Velachery, OMR) and the address and landmark; no thin pages per locality.
6. **Accessibility to fetchers.** Static HTML, fast, and no interstitials or popups.

**AI crawlers.** `robots.txt` allows all crawlers, so AI assistants can read and cite the site.

If the owner wants to opt out of *model training* while staying in search, add `User-agent` blocks for training-only crawlers, such as `GPTBot`, `CCBot` and `Google-Extended`. Check each vendor's current documentation first, because these tokens and their effects change. This is an owner decision; nothing is blocked today.

## 5. Content plan (after sign-off)

- **Monthly:** one new guide, on a question patients actually ask at the clinic. Each must:
  - be reviewed by the doctor before publishing;
  - cite a named source or be phrased as general guidance;
  - link to the relevant service page and FAQ.

  Candidate topics, all to be validated against the clinic's real questions:
  - what happens at a first naturopathy consultation (with real details once confirmed);
  - diet and routine basics for digestion complaints (with "see a doctor if" boundaries);
  - yoga for beginners, and what to expect;
  - chemical peel aftercare (AAD-based).
- **Quarterly:** re-review clinical pages and update "last reviewed".
- **Photos** from the shoot list in `CONTENT_MAPPING.md` §4, with honest alt text.
- **Patient stories:** only with written consent per quote, and no outcome claims.
- **Never:** keyword stuffing, doorway pages for each town, AI-mass-produced articles, bought links, fake or incentivised reviews, before/after photos, or claims the clinical review list forbids (`CLINICAL_REVIEW.md` §6).

## 6. Google Business Profile checklist (owner actions; nothing changed by us)

External listings must not be changed without the owner's approval. This checklist is for the owner, or for whoever the owner authorises.

| # | Check | Why |
|---|---|---|
| 1 | Confirm who owns the profile, and that it is **not suspended or unverified**. Check for **Google-applied edits**: changed hours, phone, website, category or pin. | The most likely external cause of the drop in walk-ins (PROJECT_AUDIT H3) |
| 2 | Business name exactly **Har's Wellness**, with no added keywords such as "best naturopathy clinic Chennai" | Keyword-stuffed names break Google's guidelines and risk suspension |
| 3 | **Pin on the actual entrance** (above FB Cakes, Velachery-Tambaram Main Road). Send us the place share link afterwards. We put it in `site.config.mjs` → `maps.verifiedPlaceUrl`, so every "Directions" button opens the verified place. Exact coordinates can then come from that pin, never approximated. | Wrong pins send people to the wrong door; the old site used an unverified dropped pin |
| 4 | **Categories:** the most specific accurate primary category (for example a naturopathy practitioner category, if offered in your locale), plus only secondary categories for services actually offered (yoga, skin care / facial) | Categories drive which searches the profile appears in |
| 5 | **Hours** match the website (Mon-Sat 9 am-8 pm, Sunday closed: to be confirmed). Add special hours for public holidays. | Wrong hours lose walk-ins and annoy patients |
| 6 | **Phone** +91 84383 59528, the same number as the website | NAP consistency |
| 7 | **Website link:** `https://harswellness.in/?utm_source=google&utm_medium=organic&utm_campaign=gbp`. **Appointment link** (if shown): `https://harswellness.in/contact?utm_source=google&utm_medium=organic&utm_campaign=gbp-appointment#enquiry` | The site then records "Found us via: Google Business Profile / Maps" on enquiries and in counts. Verified: the classifier recognises both. |
| 8 | **Services** list mirrors the website's service names, with short honest descriptions and no claims | Consistency, and relevance for service searches |
| 9 | **Description** (750 characters, no links, no claims). Draft, to use only after the facts are confirmed: *"Har's Wellness is a naturopathy and aesthetic clinic in Pallikaranai, Chennai, on Velachery-Tambaram Main Road above FB Cakes. Consultations are with Dr. Thamaraiselvi P (BNYS, DCC). The clinic offers naturopathy consultations with diet and lifestyle guidance, natural therapies, women's wellness and PCOS lifestyle support, yoga sessions, and gentle facial treatments including manual facial lifting, facial cupping, Hydra facial and skin hydration. Care is planned to work alongside your own doctor. Open Monday to Saturday, 9 am to 8 pm. Please call before visiting."* | Accurate, local and consistent with the site |
| 10 | **Photos:** exterior with signboard, the entrance and stairs, reception, treatment rooms, the doctor. No stock images, no before/after, no patients without written consent. | Photos help people find the door and build trust |
| 11 | **Reviews:** ask every patient the same way, with no selective asking ("review gating") and no rewards. Reply politely, and **never confirm someone is a patient or mention any health detail in a reply.** | Google policy, plus patient privacy |
| 12 | **Attributes** only if true. For example, do not mark "wheelchair accessible" unless the entrance and clinic are step-free. | Accuracy; access claims must be verified (spec) |
| 13 | **Insights:** record monthly calls, direction requests and website clicks for the last 6 months *now*, as the baseline. | Needed to confirm what caused the drop |
| 14 | **Same NAP and hours elsewhere:** Justdial, Practo, Sulekha, Bing Places, Apple Business Connect, Instagram bio, YouTube "About" | Conflicting listings confuse both people and search engines |

## 7. Search Console (after launch)

1. Make sure the domain property (verification TXT already in DNS) is accessible to the owner and the agency.
2. Submit `https://harswellness.in/sitemap.xml`. Inspect `/`, `/contact` and the service pages, and request indexing.
3. **Removals:** request removal of the old testimonial lab-report image (`/assets/img/testi-report.webp`) from Google Images if it appears (HW-017). It is no longer deployed.
4. Weekly for 8 weeks:
   - Pages report: "Not found (404)", "Page with redirect", "Duplicate without user-selected canonical";
   - Performance by query: branded vs service vs "near me";
   - Enhancements: breadcrumbs.
5. Expect a period of 2–8 weeks of re-crawling while the new URLs and redirects settle. Judge results on 30- and 60-day windows (`MEASUREMENT_PLAN.md`).
