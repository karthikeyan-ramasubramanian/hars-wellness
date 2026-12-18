import { html } from '../lib/html.mjs';

/**
 * Health sources cited on the site. Every entry was opened and read on the date in `checked`
 * (see docs/CLINICAL_REVIEW.md → "Source log"). Only cite a statement a source actually makes.
 * Do not add a source here without reading it; record what it supports in `supports`.
 */
export const SOURCES = {
  'who-pcos': {
    citation: html`World Health Organization. <cite>Polycystic ovary syndrome</cite>. Fact sheet, 22 January 2026.`,
    url: 'https://www.who.int/news-room/fact-sheets/detail/polycystic-ovary-syndrome',
    urlLabel: 'who.int',
    checked: '2026-12-18',
    supports: 'prevalence 10-13%, up to 70% undiagnosed, symptoms, 2-of-3 diagnosis after excluding other causes, cause unknown + family history, no cure, lifestyle for all even without weight loss, pregnancy support and monitoring, mental health, long-term risks',
  },
  'pcos-guideline-2023': {
    citation: html`Teede HJ, Tay CT, Laven JJE, et al. Recommendations from the 2023 International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome. <cite>J Clin Endocrinol Metab</cite>. 2023;108(10):2447-2469. doi:10.1210/clinem/dgad463.`,
    url: 'https://academic.oup.com/jcem/article/108/10/2447/7242360',
    urlLabel: 'academic.oup.com',
    checked: '2026-12-18',
    supports: 'insulin resistance is a pathophysiological factor (1.9.12); AMH alternative to ultrasound in adults only and not a single test (1.5.3); no diet composition better than another (3.3.1); adult activity 150-300 min moderate or 75-150 min vigorous + muscle strengthening 2 days (3.4.3); weight stigma (3.6.1); depression screening (2.2.1); emphasis on lifestyle, emotional wellbeing, quality of life',
  },
  'nhs-pmos': {
    citation: html`NHS. <cite>Polyendocrine metabolic ovarian syndrome (PMOS)</cite> (previously called polycystic ovary syndrome). Page last reviewed 30 June 2026.`,
    url: 'https://www.nhs.uk/conditions/polycystic-ovary-syndrome-pcos/',
    urlLabel: 'nhs.uk',
    checked: '2026-12-18',
    supports: 'new name PMOS, symptom list incl. tiredness and dark skin patches, no cure, lifestyle and medicines, higher risk with family history or Asian background, complications',
  },
  'hatayama-2008': {
    citation: html`Hatayama T, Kitamura S, Tamura C, Nagano M, Ohnuki K. The facial massage reduced anxiety and negative mood status, and increased sympathetic nervous activity. <cite>Biomed Res</cite>. 2008;29(6):317-320. doi:10.2220/biomedres.29.317.`,
    url: 'https://www.jstage.jst.go.jp/article/biomedres/29/6/29_6_317/_article',
    urlLabel: 'jstage.jst.go.jp',
    checked: '2026-12-18',
    supports: '32 healthy women, one 45-minute facial massage, anxiety (STAI) and negative mood (POMS) scores fell afterwards; before/after design, no control group',
  },
  'nccih-cupping': {
    citation: html`National Center for Complementary and Integrative Health (US NIH). <cite>Cupping</cite>. Last updated November 2018.`,
    url: 'https://www.nccih.nih.gov/health/cupping',
    urlLabel: 'nccih.nih.gov',
    checked: '2026-12-18',
    supports: 'most research low quality; may help pain but evidence not strong; temporary marks; side effects incl. persistent discolouration, scars, burns, infections, may worsen eczema or psoriasis; does not discuss facial cupping',
  },
  'medlineplus-facial-swelling': {
    citation: html`MedlinePlus Medical Encyclopedia (US National Library of Medicine). <cite>Facial swelling</cite>. Reviewed 1 January 2025.`,
    url: 'https://medlineplus.gov/ency/article/003105.htm',
    urlLabel: 'medlineplus.gov',
    checked: '2026-12-18',
    supports: 'causes (allergy, angioedema, infection, sinusitis, dental abscess, drug reactions, injury, surgery…); see a provider for sudden/painful/severe or lasting/worsening swelling, breathing difficulty, fever/redness; emergency if breathing problems or burns',
  },
  'aad-chemical-peels': {
    citation: html`American Academy of Dermatology. <cite>Chemical peels: FAQs</cite>. Accessed 18 December 2026.`,
    url: 'https://www.aad.org/public/cosmetic/younger-looking/chemical-peels-faqs',
    urlLabel: 'aad.org',
    checked: '2026-12-18',
    supports: 'healing time by peel depth (1-7, 7-14, 14-21 days), some patients follow a 2-4 week pre-peel plan, darker skin tones: see someone experienced, daily sunscreen after healing',
  },
  'aad-fat-removal': {
    citation: html`American Academy of Dermatology. <cite>Cellulite and fat removal</cite>. Accessed 18 December 2026.`,
    url: 'https://www.aad.org/public/cosmetic/fat-removal',
    urlLabel: 'aad.org',
    checked: '2026-12-18',
    supports: 'dermatologists offer non-invasive fat removal and liposuction; liposuction is not a substitute for weight loss and exercise',
  },
  'aad-premature-aging': {
    citation: html`American Academy of Dermatology. <cite>11 ways to reduce premature skin aging</cite>. Last updated 24 February 2021.`,
    url: 'https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/reduce-premature-aging-skin',
    urlLabel: 'aad.org',
    checked: '2026-12-18',
    supports: 'sun plays a major role in premature skin ageing; smoking greatly speeds skin ageing; daily broad-spectrum, water-resistant SPF 30+ sunscreen on uncovered skin; daily facial moisturiser; balanced diet, less alcohol, exercise most days; self-tanner rather than tanning',
  },
  'nhs-lumps': {
    citation: html`NHS. <cite>Lumps</cite>. Page last reviewed 5 February 2024.`,
    url: 'https://www.nhs.uk/conditions/lumps/',
    urlLabel: 'nhs.uk',
    checked: '2026-12-18',
    supports: 'see a GP if worried or a lump is still there after 2 weeks; swelling on the side of the neck that does not go down within 2 weeks',
  },
  'nhs-goitre': {
    citation: html`NHS. <cite>Goitre</cite>. Page last reviewed 11 March 2026.`,
    url: 'https://www.nhs.uk/conditions/goitre/',
    urlLabel: 'nhs.uk',
    checked: '2026-12-18',
    supports: 'a goitre (swelling in the neck from the thyroid) is not usually serious but should be checked by a GP; emergency help if it is hard to breathe',
  },
  'who-physical-activity': {
    citation: html`World Health Organization. <cite>Physical activity</cite>. Fact sheet, 4 November 2026.`,
    url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
    urlLabel: 'who.int',
    checked: '2026-12-18',
    supports: 'any amount of physical activity is better than none; benefits in pregnancy; guidelines cover people with chronic conditions',
  },
};

/**
 * Numbered source list for one page. `ref('who-pcos')` returns the citation marker; the page renders
 * `list` with sourceList(). Throws if a page cites a source it does not list.
 */
export const sourceSet = (keys, citeFn) => {
  const list = keys.map((key, i) => {
    if (!SOURCES[key]) throw new Error(`Unknown source: ${key}`);
    return { id: String(i + 1), key, ...SOURCES[key] };
  });
  const ref = (...ks) => citeFn(...ks.map((k) => {
    const s = list.find((x) => x.key === k);
    if (!s) throw new Error(`Source ${k} is cited but not listed on this page`);
    return s.id;
  }));
  return { list, ref };
};
