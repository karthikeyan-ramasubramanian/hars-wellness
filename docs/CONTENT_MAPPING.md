# Content mapping

Where every piece of client-supplied and legacy content went, what changed and why, and its review status.
Source material:
- **Client appendix**: the client text reproduced in `HARS_WELLNESS_MASTER_PROMPT.md`. It is owner-only and git-ignored.
- **Legacy site**: the pages in `legacy/`, which are the live site as of commit `0814483`.

The appendix is treated as client copy, not as evidence of clinical efficacy (spec). Every health statement was checked against a named source (`src/data/sources.mjs`) or rewritten as a limit. Unsupported statements were removed.

Review status refers to `src/data/review.mjs`. **Pending** means the page is drafted but awaits sign-off: owner sign-off for business facts, and practitioner sign-off for clinical pages. No page is approved yet.

## 1. Client appendix: pillar copy

| Client block | Destination | What changed | Status |
|---|---|---|---|
| PCOS / women's wellness copy (intro, symptoms, 4 causes, 5 lifestyle supports, regular monitoring, pregnancy, CTA) | **`/pcos-lifestyle-support`**: what the clinic offers, what lifestyle can and cannot do, first consultation. **`/knowledge-centre/pcos-guide`**: the educational long form. | Causes reworded to match the 2023 international guideline. Insulin resistance is described as a "pathophysiological factor", not *the* cause. Lifestyle claims are tied to WHO and the guideline, with the activity amounts the guideline gives. "Natural management" is reframed as working *alongside* medical care. The "get a medical evaluation first" and "no promise of…" sections were added. | Pending (clinical) |
| Facial lifting / face sculpting copy (what it is, how it works, 7 listed benefits, who it suits, session, CTA) | **`/manual-facial-lifting`** (service) and **`/knowledge-centre/manual-facial-lifting-guide`** (pillar article) | The 7 benefits became an "expectations" list with check and limit items. Relaxation is the only effect with any study behind it: Hatayama 2008, 32 healthy women, no control group, and the page says so. "Improve the appearance of facial contours" and "support a healthy-looking glow" are presented as how clients describe it, not as outcomes. A "regular facial vs facial lifting" comparison table and a safety section (MedlinePlus: when facial swelling needs a doctor) were added. | Pending (clinical) |
| Contact block (location, website, WhatsApp, "Book your consultation") | Contact data comes from the single business record in `src/site.config.mjs`. Each service page has a hero Book/Call/WhatsApp group, and each page ends with a CTA band. | WhatsApp uses the full international number with a generic greeting, never a health topic. "Book" leads to the enquiry form, not to instant booking. | Pending (owner) |
| Tagline "Natural Care. Healthy Skin. Holistic Wellness." | **Home hero**, as the large display line inside the H1, after the descriptive "Naturopathy & aesthetic clinic in Pallikaranai, Chennai". Search engines and screen readers get the descriptive part first. | Sentence case. It is used as a brand line only, with no claim attached. | Pending (owner) |

## 2. Client appendix: the 10 numbered FAQs

All 10 are on `/faq` (grouped by topic) and on their service pages. Answers follow a short-answer-first pattern with a "read more" link. Stable anchors (`/faq#<id>`) let other pages and AI answers cite them precisely.

| # | Client question | Final id and wording | Also shown on | Changes | Status |
|---|---|---|---|---|---|
| P1 | Can PCOS be managed naturally? | `pcos-managed-naturally` (same) | `/pcos-lifestyle-support`, `/knowledge-centre/pcos-guide` | "Managed" means symptoms and risks, not a cure. Lifestyle works alongside medical care when needed. | Pending (clinical) |
| P2 | Does every woman with irregular periods have PCOS? | `irregular-periods-pcos` (same) | same | Lists other causes of irregular cycles (thyroid problems, high prolactin, stress, weight change, breastfeeding, the years around menopause). A doctor diagnoses PCOS after ruling these out. | Pending (clinical) |
| P3 | Is weight loss necessary for every woman with PCOS? | `pcos-weight-loss` (same) | same | "PCOS affects women of all body sizes"; goals are individual; "never… shame or extreme diets". This matches the guideline's weight-stigma recommendation 3.6.1. | Pending (clinical) |
| P4 | Can yoga help women with PCOS? | `yoga-pcos` (same) | same + `/yoga` | Yoga is framed as activity, stress support and well-being, "not a stand-alone cure for PCOS", and one part of a wider plan with medical follow-up | Pending (clinical) |
| P5 | Where can I get women's wellness support in Pallikaranai? | `womens-wellness-where` (same) | `/pcos-lifestyle-support` | Local answer with address and landmark; "call before visiting" | Pending (owner) |
| F1 | Does manual facial lifting really work? | `facial-lifting-work` (same) | `/manual-facial-lifting`, guide | May make temporary puffiness less noticeable; many find it relaxing. It is not a surgical lift and gives no permanent lift. Research is "limited and mostly small studies". The short answer was tightened on 18 Dec 2026 to drop "relax facial muscles / improve facial contours", which has no study behind it. | Pending (clinical) |
| F2 | How many sessions are required? | `facial-sessions`: "How many manual facial lifting sessions will I need?" | same | No fixed number. A consultation helps decide a schedule. Effects are temporary, so it is something to repeat if enjoyed, not a course with permanent results. | Pending (clinical) |
| F3 | Is manual face lifting painful? | `facial-painful` (same) | same | Usually gentle. Tell the therapist at once if anything is uncomfortable, and it should never hurt. Skin may look pink briefly. | Pending (clinical) |
| F4 | Is manual facial lifting better than Botox? | `facial-vs-botox` (same) | same + `/aesthetic` | Different treatments, not interchangeable. Massage cannot copy injectables. For injectables, see a qualified dermatologist or plastic surgeon. | Pending (clinical) |
| F5 | Where can I get manual facial lifting in Pallikaranai? | `facial-where`: merged with GEO-1/GEO-2 as "Where can I get manual facial lifting or natural face sculpting in Chennai?" | `/manual-facial-lifting` | One answer serves three near-identical questions, so there are no duplicate thin answers | Pending (owner) |

## 3. Client appendix: the 6 AI-search (GEO) questions

| # | Question | Destination | Status |
|---|---|---|---|
| GEO-1 | Where can I get natural face lifting in Chennai? | Merged into `facial-where` (above) | Pending (owner) |
| GEO-2 | Which clinic offers manual facial massage in Pallikaranai? | Merged into `facial-where` | Pending (owner) |
| GEO-3 | What is the best non-invasive face sculpting treatment? | `best-face-sculpting`: "no single best treatment for everyone"; the choice depends on skin, goals, budget and downtime. Hands-on options are gentle with temporary effects; device and medical options carry different risks. Shown on `/faq`, `/manual-facial-lifting` and `/aesthetic`. | Pending (clinical) |
| GEO-4 | Does facial massage help reduce puffiness? | `massage-puffiness`: may make temporary (e.g. morning) puffiness less noticeable for a while. Ongoing, one-sided or painful swelling needs a doctor (MedlinePlus). On `/faq` and `/manual-facial-lifting`; also the `#puffiness` section of the facial guide. | Pending (clinical) |
| GEO-5 | What is the difference between facial cupping and manual lifting? | `cupping-vs-lifting` + article `/knowledge-centre/facial-lifting-vs-facial-cupping` (NCCIH cupping) | Pending (clinical) |
| GEO-6 | Is natural face sculpting safe? | `face-sculpting-safe`: low risk for most healthy adults; who should seek advice first (skin infection, recent procedures, bleeding disorder or blood thinners…); stop if it hurts | Pending (clinical) |

## 4. Client appendix: the 4 image alt-text suggestions

| Suggested alt | Decision |
|---|---|
| Manual facial lifting treatment in Pallikaranai Chennai | **Not used.** No photograph of a facial treatment exists. Putting this alt on an unrelated image would mislead screen-reader users and search engines (WCAG 1.1.1). |
| Natural face sculpting massage at Har's Wellness | Not used (same reason) |
| Professional facial massage for facial relaxation | Not used (same reason) |
| Non-invasive facial wellness treatment in Chennai | Not used (same reason) |

**Recommended action:** a short photo session at the clinic:
- treatment room, entrance and signboard, reception;
- the doctor at work;
- a facial session, only with the client's written consent, or posed by staff.

Each photo then gets an alt text that describes what is actually in it. These suggestions can guide the wording, but no keyword stuffing. The image pipeline (`tools/scripts/optimize-images.mjs`) already produces AVIF/WebP sizes.

## 5. Client appendix: pillar and 3 supporting articles

| Client recommendation | Published as | Notes | Status |
|---|---|---|---|
| Pillar blog (facial lifting) | `/knowledge-centre/manual-facial-lifting-guide` | Links to the service page and to all three supporting articles | Pending (clinical) |
| Manual Facial Lifting vs Facial Cupping – Which Is Better? | `/knowledge-centre/facial-lifting-vs-facial-cupping` | The title says "How They Differ" because neither is "better" in general. The H1 keeps the question. | Pending (clinical) |
| Does Face Sculpting Massage Help Reduce Double Chin? | `/knowledge-centre/face-sculpting-double-chin` | Short answer: massage does not remove fat. Covers causes and when a lump needs a GP (NHS). Some cause statements carry no citation: see `CLINICAL_REVIEW.md` §3. | Pending (clinical) |
| Natural Face Lifting After 30 – Benefits of Manual Facial Massage | `/knowledge-centre/facial-massage-after-30` | Realistic benefits and limits. Sun protection and smoking advice from AAD. | Pending (clinical) |
| (PCOS pillar, added) | `/knowledge-centre/pcos-guide` | Educational counterpart to the PCOS service page | Pending (clinical) |

## 6. Legacy site content

| Legacy item | Destination / decision |
|---|---|
| Home hero, intro, service cards (Naturopathy, Aesthetic, Yoga, Holistic therapies, Ayurveda, Physiotherapy) | `/` hero and services index. **Ayurveda is not listed**: no confirmation it is offered, and the doctor's qualification is in naturopathy (HW-040). Physiotherapy is kept as a therapy card with a reviewer note. |
| Home stats "2.5K+ patients", "99% Curable Rate", "5+ years", "TNCEA Accredited", "zero side effects", "Best…clinic" | **Removed** (HW-016). Unverifiable or prohibited claims. The build's banned-claims lint stops them coming back. |
| "Yoga sessions for kids & adults" (home card) | `/yoga` (formats to be confirmed) and FAQ `yoga-children` |
| About: vision, mission, promise | `/about` pillars |
| About: "Areas of Excellence" (cancer, heart, liver, respiratory, neurological diseases) | **Removed.** Treating serious disease is a claim that needs evidence and medical oversight. Flagged in a reviewer note on `/about`. |
| About: pulse, tongue and iris diagnosis | **Removed.** These are not validated diagnostic methods; flagged for owner review. |
| About FAQ 01 "Why choose Har's Wellness…" | Not carried over. It was promotional; the honest parts are in the `/about` principles. |
| About FAQ 02 "How does Har's Wellness identify the root cause…" | Merged into `consultation-what-happens` (no "root cause" promise) |
| About FAQ 03 "non-invasive and painless?" | `painful-invasive` |
| About FAQ 04 "What natural therapies…" | `therapies-offered` + the `/naturopathy#therapies` cards |
| About FAQ 05 "personalized and result-oriented…" | Merged into `consultation-what-happens` (no "result-oriented" promise) |
| About FAQ 06 "What health conditions…" | `which-concerns`, rewritten as concerns people *discuss*, with a "see your doctor" boundary |
| About FAQ 07 "natural skin care and facial treatments?" | `facial-treatments-offered` + `/aesthetic` |
| About FAQ 08–10 (fertility, infertility, PCOS and fertility) | Merged into `fertility-support` and `pcos-pregnancy`. The answer says the clinic offers lifestyle support alongside a gynaecologist or fertility specialist, "does not offer fertility treatment", and when to see a specialist. |
| About FAQ 11 "Where is Har's Wellness located?" | `where-is-the-clinic` |
| Naturopathy page and nav (Detox, Cupping, Reflexology, Physiotherapy, Diet, Acupuncture, Acupressure, Hydrotherapy, Herbal pack, Mud therapy, Diet therapy, Therapeutic massage, Yoga, Meditation, "GIT issue", "Skin problems") | `/naturopathy#therapies`: 10 therapy cards, each with what it is, what to expect and who should check first. Concerns (digestion, skin…) go in a "concerns people often discuss" list. **Detox** is an honest section (`#detox`) with FAQ `detox-meaning`: the body clears waste itself, and no "toxin removal" claim is made. |
| Aesthetic page (Hydra facial, Chemical peel, Wart removal, Skin hydration, facial cupping) | `/aesthetic` cards. The device, peel types and who performs wart removal are flagged for confirmation. Chemical peel content follows the AAD. |
| Testimonials (6 written quotes) | `/testimonials`, verbatim, **preview only** until written consent is recorded per quote. The production build refuses to publish without consent. |
| Testimonial lab report image (AMH values etc.) | **Removed** from pages and from the deployed output (HW-017). It stays in `legacy/` in git history. The owner should request removal from Google Images if it was indexed. |
| Contact page (address, phone, e-mail, map) | `/contact`: call/WhatsApp/directions first, enquiry form, hours, click-to-load map |
| Stock or AI illustrations (Ayurveda, holistic, yoga, meditation, w1–w3) | **Not used**, because they misrepresent the clinic. Only the authentic portrait and the logo are used. |

## 7. Content added (not in client or legacy material)

All of it is drafted from the cited sources, written as general information and pending review:
- consultation steps;
- therapy safety notes ("check with the doctor first if…");
- the PCOS guide sections on diagnosis, long-term health and well-being;
- the privacy notice;
- the editorial policy on `/knowledge-centre`;
- visiting and booking FAQs (`how-to-book`, `walk-in`, `fees`, `first-visit-bring`, `nearby-areas`).

**Nothing about prices, timings, staff, equipment or access is stated as fact until the owner confirms it.**
