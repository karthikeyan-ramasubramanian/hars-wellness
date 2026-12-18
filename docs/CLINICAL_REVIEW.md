# Clinical and owner review report (internal)

**For:** Dr. Thamaraiselvi P (clinical sign-off) and the clinic owner (business facts).
**Status on 18 Dec 2026:** every page is a **draft**. Nothing has been approved. The production build refuses to publish a page until it is signed off in `src/data/review.mjs`.

The website gives general information about wellness services. Answers were written to be useful *and* safe:
- no promise of cure;
- no "best", "guaranteed" or "permanent";
- no patient numbers or success rates;
- "keep taking prescribed medicines";
- "see a doctor" boundaries;
- emergency numbers 108/112 where relevant.

The build has a lint that blocks the banned claims.

**Safety text removed at the owner's request (18 Dec 2026).** Please take this into account when reviewing:
- the footer disclaimer on every page ("The information on this website is general and does not replace advice from your own doctor…");
- the "This page is general information, not a diagnosis" box on Naturopathy, PCOS lifestyle support and all 5 guides;
- the Naturopathy "Working safely alongside your doctor" section, with its "Seek medical help urgently" box;
- the Contact page's "Not for emergencies" box.

What remains:
- emergency numbers on About, in the Naturopathy list "What naturopathy is not", and in the double-chin and manual facial lifting guides;
- each therapy card's "Check with the doctor first if…" list;
- the page-specific "see a doctor" cautions.

## 1. How to sign off

1. Read the page on the preview: run `npm run dev` and open http://127.0.0.1:8788. Yellow boxes marked "To confirm before publishing" show the open questions on most pages. The doctor profile and Naturopathy no longer show them (removed at the owner's request on 18 Dec 2026), so use the table in §2 for those two pages.
2. Send corrections. They are made in the page file and re-checked.
3. When a page is right, set its entry in `src/data/review.mjs`:
   ```js
   naturopathy: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2027-01-05' },
   ```
4. On release, an approved clinical page shows who reviewed it and when:
   - articles: "Reviewed by Dr. Thamaraiselvi P, BNYS, on 5 January 2027" under the title;
   - service pages: "Reviewed by Dr. Thamaraiselvi P, BNYS, DCC · Last reviewed 5 January 2027" at the foot of the page.

   The same reviewer and date go into the structured data. **The build refuses a clinical approval that is not recorded in the doctor's name, a future date, or a simulated "DRY RUN" approval**, so the site can never claim a review that did not happen (tested in `tests/build-gates.test.mjs`). Pages still pending can be held back with `npm run build:release`. Home, Contact and Privacy must be approved before any release.

## 2. Pages and what each needs

Clinical sign-off (practitioner) is needed for: `/naturopathy`, `/aesthetic`, `/manual-facial-lifting`, `/pcos-lifestyle-support`, `/yoga`, `/faq` and all 5 articles. Owner sign-off is needed for: `/`, `/contact`, `/about`, `/dr-thamaraiselvi`, `/services`, `/knowledge-centre`, `/testimonials` and `/privacy`.

| Page | Open questions (shown on the preview as reviewer notes, except for `/dr-thamaraiselvi` and `/naturopathy`) |
|---|---|
| `/about` | (a) The old site listed "areas of excellence" including cancer care and heart, liver, respiratory and neurological diseases, and pulse, tongue and iris diagnosis. **These are not repeated.** Confirm they stay off. (b) Floor, lift or stairs, parking, public transport: nothing about access is published until confirmed. |
| `/aesthetic` | Hydra facial device: is it the HydraFacial brand or a generic hydra-dermabrasion device? Skin hydration: what is included, which products? Chemical peels: types and strengths, who performs them, how skin is prepared and patch-tested? Wart removal: still offered? Method, and who performs it? It must be done by an appropriately qualified practitioner, or the card is removed. |
| `/dr-thamaraiselvi` | Full form and awarding body of the **DCC**; BNYS college and year; registration number and council (optional to show); languages spoken; further training such as yoga therapy or facial techniques. |
| `/manual-facial-lifting` | Who performs facial treatments (the doctor or trained staff, and their training); usual session length; oils or creams used, so allergy questions can be answered. |
| `/naturopathy` | Usual consultation length; are online consultations offered? (A patient story mentions an online detox programme.) Physiotherapy: still offered, and by a qualified physiotherapist? Otherwise the card is removed. The actual detox programme: length, food, therapies, supervision, online option. |
| `/naturopathy` therapy cards | Each card has a "Check with the doctor first if…" list. **These safety lists are general drafts and need the practitioner's own clinical judgement.** They cover hydrotherapy (heart, blood pressure, circulation, reduced sensation, pregnancy), acupuncture (bleeding disorders, blood thinners, pacemaker, pregnancy), massage (blood-clot history, injury, infection, pregnancy), mud and herbal packs, cupping, acupressure, reflexology, physiotherapy, and yoga and meditation. |
| `/yoga` | Formats running now (adults, children, group or one-to-one, online); who leads them; session length; timings; fees. The old home page said "for kids & adults". |
| `/pcos-lifestyle-support`, `/knowledge-centre/pcos-guide` | Check the wording of the causes, diagnosis (including "AMH in adults only") and pregnancy sections, and the activity amounts quoted from the 2023 guideline. Confirm what a first consultation for PCOS involves at the clinic. |
| `/testimonials` | The 6 quotes from the old site: permission status unknown, and several describe health details. Publish a quote only with the patient's **written** permission for that exact text and name (initials are fine). Record consent in `src/data/testimonials.mjs` (`consent: 'confirmed'`). Until then the page cannot be released. |
| `/privacy` | Which e-mail delivery service will be used; how long enquiry e-mails are kept; who handles privacy requests. A legal review against India's **Digital Personal Data Protection Act, 2023** and its Rules is recommended. |
| `/`, `/contact` (business facts in `src/site.config.mjs`) | Opening hours, public holidays and walk-in policy. The public e-mail address. **The Google Business Profile place link**: until it is supplied, "Directions" searches the address, and no map coordinates are published (never approximated). The list of nearby areas served, used in structured data and in the "nearby areas" FAQ. The copyright start year. |

## 3. Evidence: source log

Every source below was opened and read on **18 Dec 2026**. Citations appear as numbered references on the pages; the register is in `src/data/sources.mjs`.

| Key | Source | What it is used for |
|---|---|---|
| who-pcos | WHO, *Polycystic ovary syndrome* fact sheet, 22 Jan 2026 | Prevalence (10–13%, up to 70% undiagnosed), symptoms, diagnosis by 2 of 3 features after excluding other causes, no cure, lifestyle helps even without weight loss, pregnancy support |
| pcos-guideline-2023 | Teede HJ et al. *Recommendations from the 2023 International Evidence-based Guideline for PCOS.* JCEM 2023;108(10):2447–2469, doi:10.1210/clinem/dgad463 | Insulin resistance as a pathophysiological factor (1.9.12); AMH an alternative to ultrasound in adults only, never a single test (1.5.3); no diet composition better than another (3.3.1); adult activity 150–300 min moderate or 75–150 min vigorous, plus muscle strengthening on 2 days (3.4.3); avoid weight stigma (3.6.1); screening for depression (2.2.1). (Anxiety, depression, eating disorders and body image are cited to WHO.) |
| nhs-pmos | NHS, *PMOS (previously called PCOS)*, reviewed 30 Jun 2026 | The new name PMOS; symptoms; higher risk with family history or Asian background; complications |
| hatayama-2008 | Hatayama T et al. Biomed Res 2008;29(6):317–320, doi:10.2220/biomedres.29.317 | **The only facial-massage study cited.** 32 healthy women, one 45-minute massage; lower anxiety (STAI) and negative mood (POMS) afterwards. Before/after design with no control group, so it supports "may feel relaxing" and nothing more. |
| nccih-cupping | NCCIH, *Cupping*, Nov 2018 | Research mostly low quality; temporary marks; side effects (discolouration, scars, burns, infections; may worsen eczema or psoriasis) |
| medlineplus-facial-swelling | MedlinePlus, *Facial swelling*, reviewed 1 Jan 2025 | When facial swelling needs a doctor or emergency care |
| aad-chemical-peels | AAD, *Chemical peels: FAQs* | Healing by depth (1–7, 7–14, 14–21 days); pre-peel plans of 2–4 weeks for some; darker skin tones should see someone experienced; sunscreen afterwards |
| aad-fat-removal | AAD, *Cellulite and fat removal* | Medical fat-reduction options exist; liposuction is not a substitute for weight loss and exercise |
| aad-premature-aging | AAD, *11 ways to reduce premature skin aging*, updated 24 Feb 2021 | Sun and smoking; daily SPF 30+ broad-spectrum water-resistant sunscreen; moisturiser; diet, alcohol, exercise; self-tanner. (Sleep is *not* in this source and is not attributed to it.) |
| nhs-lumps | NHS, *Lumps*, reviewed 5 Feb 2024 | See a GP if a lump lasts more than 2 weeks |
| nhs-goitre | NHS, *Goitre*, reviewed 11 Mar 2026 | A neck swelling should be checked; emergency if breathing is difficult |
| who-physical-activity | WHO, *Physical activity* fact sheet, 4 Nov 2026 | "Any amount … is better than none"; pregnancy. (The adult weekly amounts are quoted from the 2023 PCOS guideline, not from this page.) |

Also consulted:
- **Google Search Central guidance on AI features.** No special files or markup are needed, so there is no `llms.txt`.
- **The Search Central changelog.** FAQ rich results were removed from Google Search on 7 May 2026.

## 4. Source gaps (flagged as the spec requires)

These sources could not be read (blocked, paywalled or removed), so **nothing on the site relies on them**:
- Alam et al. 2018, *JAMA Dermatology*: facial exercises (404 / cookie wall). The site makes no claim about facial exercises.
- Hughes et al. 2013, sunscreen randomised trial (403). Sunscreen advice cites the AAD instead.
- The AAD "double chin" page (404) and the FDA deoxycholic acid (Kybella) page (404).
- Vispute et al. 2011: spot reduction (403/402).
- The Monash University PCOS guideline website (403). The guideline's journal publication (JCEM) was read instead. The verbatim Rotterdam "2 of 3" wording was taken from WHO, not from the guideline.

Statements published **without a citation**, which need the practitioner's judgement:
- `/knowledge-centre/face-sculpting-double-chin`:
  - the list of causes: fat, looser skin with age, inherited jaw shape, posture, fluid;
  - "fat under the chin usually changes along with overall body weight";
  - "healthy eating and activity that reduce body fat overall can also reduce fat under the chin over time";
  - "holding your head level changes how the area looks";
  - "chin straps, creams and gadgets … none can reshape the chin for good";
  - "massage may … relax tight jaw and neck muscles".
- `/manual-facial-lifting` and `/knowledge-centre/facial-massage-after-30`:
  - "make temporary puffiness less noticeable";
  - "leave skin looking refreshed / brighter for a while";
  - the clients' descriptions: less tension, looking a little more defined for a short time. These are labelled as client descriptions that "have not been measured in studies".
- `/knowledge-centre/facial-lifting-vs-facial-cupping`: how each treatment feels, and the "choose by preference" guidance.
- All therapy safety lists (§2).

## 5. Claims removed from the previous website

| Claim | Why removed |
|---|---|
| "99% Curable Rate", "2.5K+ patients treated", "5+ years experience", "Proven results" | Unverifiable, and outcome or volume claims for a health service mislead without evidence |
| "Best Naturopathy & Aesthetic Clinic", "Certified Doctors", "TNCEA Accredited" | Superlatives and accreditation must be verifiable. No accreditation evidence was supplied. |
| "Zero side effects", "removes body toxins" | Every treatment can have side effects. "Detox" is now explained honestly (`/naturopathy#detox`, FAQ `detox-meaning`). |
| "Areas of excellence": cancer, heart, liver, respiratory and neurological diseases | Treating serious disease is a medical claim. Lifestyle support is described as working *alongside* the patient's own doctor. |
| Pulse, tongue and iris diagnosis | Not validated diagnostic methods |
| Ayurveda | No confirmation it is offered. The doctor's qualification is in naturopathy. |
| A patient's lab report (AMH values, age, pin code) shown as a testimonial | Private health data, and it implied an outcome claim |
| "Guaranteed time slots", "Book now" | The form is a request, not a confirmed booking; the clinic calls back to confirm |

## 6. Rules for future content

The same rules are enforced by the build where possible:
- No cure, "permanent", "guaranteed", "no side effects", "best", patient counts, success rates or years of experience. The lint allows these words only in an explicit negation, such as "there is no cure".
- Every health fact either cites a named source in `src/data/sources.mjs` (which the build checks) or is phrased as general guidance pending review.
- Keep "see a doctor" and emergency boundaries on any page about symptoms.
- Testimonials need written consent per quote. No before/after photos. No lab reports. No rewards for reviews.
- Update the "last reviewed" date when a clinical page is re-reviewed, at least yearly.
