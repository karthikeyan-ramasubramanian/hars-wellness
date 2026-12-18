import { html } from '../lib/html.mjs';
import { business } from '../site.config.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, reviewNote, sourceList, cite } from '../lib/components.mjs';
import { glance, whoProvides, whereText, feesText, faqSection, checkList, limitList, textLink, serviceActions } from '../lib/page-kit.mjs';
import { sourceSet } from '../data/sources.mjs';
import { pageGraph, serviceNode } from '../lib/schema.mjs';

const therapies = [
  {
    id: 'diet-therapy',
    name: 'Diet therapy and nutrition guidance',
    kind: 'Food and routine',
    what: 'A personalised eating plan built around the food you already eat, your budget, your work hours and your goals, with follow-up to adjust it.',
    expect: 'Questions about a typical day of eating, then practical changes you can make at home. No special products are needed.',
    check: 'you take medicines for diabetes or blood pressure, have kidney disease, are pregnant or breastfeeding, or have had an eating disorder.',
  },
  {
    id: 'hydrotherapy',
    name: 'Hydrotherapy',
    kind: 'Water-based',
    what: 'The use of water at different temperatures (for example baths, packs, compresses or sprays) as part of a treatment session.',
    expect: 'You may be asked to change into loose clothing. Tell the therapist straight away if the water feels too hot or too cold.',
    check: 'you have a heart condition, very high or low blood pressure, circulation problems, reduced feeling in your feet, or are pregnant.',
  },
  {
    id: 'mud-therapy',
    name: 'Mud therapy and herbal packs',
    kind: 'Packs',
    what: 'Cool or warm packs of prepared mud or herbs applied to areas such as the abdomen, eyes or face, or used as a mud bath.',
    expect: 'You rest while the pack is in place, then it is removed and the skin is cleaned.',
    check: 'you have broken skin, an active skin infection, allergies or very sensitive skin.',
  },
  {
    id: 'cupping',
    name: 'Cupping',
    kind: 'Hands-on',
    what: 'Cups placed on the skin create suction. It usually leaves round, temporary marks that fade over several days.',
    expect: 'A tight, pulling sensation under the cups. Research on cupping is mostly of low quality, so evidence for its benefits is limited.',
    check: 'you take blood-thinning medicines, have a bleeding disorder, eczema or psoriasis, or are pregnant.',
    cite: 'nccih-cupping',
  },
  {
    id: 'acupuncture',
    name: 'Acupuncture',
    kind: 'Needles',
    what: 'Very fine needles placed at chosen points on the body and left in for a short time.',
    expect: 'A brief prick, then usually little discomfort. Ask how needles are handled: they should be sterile and used only once.',
    check: 'you have a bleeding disorder, take blood thinners, have a pacemaker, are pregnant or are afraid of needles.',
  },
  {
    id: 'acupressure',
    name: 'Acupressure',
    kind: 'Hands-on',
    what: 'Firm finger pressure on chosen points, without needles.',
    expect: 'Pressure that may feel strong but should not hurt. Say so if it does.',
    check: 'you have an injury, recent surgery or a painful swelling in the area to be treated.',
  },
  {
    id: 'reflexology',
    name: 'Reflexology',
    kind: 'Hands-on',
    what: 'Pressure and massage applied to areas of the feet, and sometimes the hands. Many people find it relaxing.',
    expect: 'You sit or lie comfortably with your feet bare. Reflexology cannot diagnose health problems.',
    check: 'you have foot wounds, an infection, gout, or diabetes affecting your feet.',
  },
  {
    id: 'therapeutic-massage',
    name: 'Therapeutic massage',
    kind: 'Hands-on',
    what: 'Massage for relaxation and to ease muscle tension, adapted to the areas that bother you.',
    expect: 'Ask for lighter or firmer pressure at any time.',
    check: 'you have a blood clot or a history of one, a recent injury or fracture, a skin infection, or are pregnant.',
  },
  {
    id: 'physiotherapy',
    name: 'Physiotherapy',
    kind: 'Movement',
    what: 'Exercise-based care to help with pain, stiffness, strength and movement after injury or with long-standing aches.',
    expect: 'An assessment of how you move, then exercises and advice to continue at home.',
    check: 'you have had recent surgery or a fracture, or pain with fever, numbness or weakness. See a doctor first.',
  },
  {
    id: 'yoga-meditation',
    name: 'Yoga and meditation',
    kind: 'Movement and breath',
    what: 'Guided postures, breathing practice and relaxation, adapted to your health and experience.',
    expect: 'Comfortable clothes and an empty-ish stomach. See the yoga page for what to bring.',
    check: 'you are pregnant, have had recent surgery, high blood pressure or a heart condition.',
    link: { path: '/yoga', text: 'Yoga and wellness sessions' },
  },
];

export default {
  id: 'naturopathy',
  path: '/naturopathy',
  group: 'service',
  clinical: true,
  title: 'Naturopathy Clinic in Pallikaranai, Chennai - Har’s Wellness',
  description: 'Naturopathy consultations with Dr. Thamaraiselvi P (BNYS) in Pallikaranai: diet and lifestyle guidance, yoga and natural therapies alongside your medical care.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Naturopathy', path: '/naturopathy' }],

  render(ctx) {
    const { list: sources, ref } = sourceSet(['nccih-cupping'], cite);
    const faqs = getFaqs(['what-is-naturopathy', 'consultation-what-happens', 'which-concerns', 'therapies-offered', 'painful-invasive', 'detox-meaning', 'stop-medicines', 'pregnancy-safety']);

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Naturopathy',
  title: 'Naturopathy clinic in Pallikaranai, Chennai',
  lead: html`Naturopathy at Har’s Wellness starts with a consultation. Together with the doctor you build a plan around food, daily routine, movement, rest and suitable natural therapies, designed to work alongside the care of your own doctor, not instead of it.`,
  after: serviceActions('consultation'),
  aside: glance([
    ['Who you will see', whoProvides()],
    ['Where', whereText()],
    ['Hours', html`${business.hoursSummary}. ${business.closedSummary}.`],
    ['Fees', feesText()],
    ['How to book', html`Send a request, call or WhatsApp. ${business.visitNote}`],
  ]),
})}

<section class="section section--white" aria-labelledby="what-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">The basics</p>
      <h2 id="what-title">What is naturopathy?</h2>
      <p>Naturopathy is a system of care that focuses on diet, lifestyle, yoga and natural therapies (such as hydrotherapy, mud packs and massage) to support health and well-being. In India, naturopathy doctors train through the BNYS degree (Bachelor of Naturopathy and Yogic Sciences).</p>
      <p>A good naturopathy plan is practical. It looks at how you eat, sleep, move and handle stress, and suggests changes you can keep up, explained in plain language and with honest expectations.</p>
    </div>
    <div class="flow">
      <h3>A plan can include</h3>
      ${checkList(['Personalised diet and lifestyle guidance', 'Yoga, breathing and relaxation', 'Natural therapies that suit your health', 'Regular follow-up to review progress'])}
      <h3>What naturopathy is not</h3>
      ${limitList(['Not a replacement for diagnosis, tests or prescribed medicine', 'Not emergency care: call 108 or 112 in an emergency', 'Not a promise of a particular result'])}
    </div>
  </div>
</section>

<section class="section" id="consultation" aria-labelledby="consultation-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Your first visit', title: 'What happens in a naturopathy consultation', id: 'consultation-title', lead: 'The first consultation is a conversation. You can ask questions at every step and decide what you want to go ahead with.' })}
    <ol class="steps">
      <li><h3>Before you come</h3><p>Bring a list of your medicines and supplements, and any recent reports or scans. Ask the clinic how long to allow.</p></li>
      <li><h3>Talk it through</h3><p>The doctor asks about your health history, medicines, food, sleep, activity, stress and what you would like to change.</p></li>
      <li><h3>Your plan</h3><p>You hear the options (what each involves, what it can realistically do and what it costs) and choose what suits you.</p></li>
      <li><h3>Follow-up</h3><p>Progress is reviewed at agreed intervals and the plan is adjusted. Medical check-ups stay with your own doctor.</p></li>
    </ol>
    <div class="section-gap">
      <h3 class="h-sub">Concerns people often discuss</h3>
      <p class="muted">The consultation is where the doctor explains what may help, and what should be checked by another doctor first.</p>
      <ul class="tag-list">
        <li>Digestion, bloating and bowel habits</li><li>Weight and eating habits</li><li>Stress and sleep</li><li>Skin concerns such as acne</li><li>Women’s wellness, PCOS and irregular cycles</li><li>Muscle and joint aches</li><li>Living with diabetes or high blood pressure, alongside your doctor’s care</li>
      </ul>
    </div>
  </div>
</section>

<section class="section section--white" id="therapies" aria-labelledby="therapies-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Therapies', title: 'Natural therapies at the clinic', id: 'therapies-title', lead: 'Not every therapy suits everyone. The doctor recommends options after your consultation, and you can always ask what the evidence says for your concern.' })}
    <div class="therapy-list">
      ${therapies.map((t) => html`
      <article class="therapy" id="${t.id}" aria-labelledby="${t.id}-title">
        <p class="pill">${t.kind}</p>
        <h3 id="${t.id}-title">${t.name}</h3>
        <dl>
          <div><dt>What it is</dt><dd>${t.what}</dd></div>
          <div><dt>What to expect</dt><dd>${t.expect}${t.cite ? ref(t.cite) : ''}</dd></div>
          <div><dt>Check with the doctor first if</dt><dd>${t.check}</dd></div>
        </dl>
        ${t.link ? html`<p>${textLink(t.link.path, t.link.text)}</p>` : ''}
        ${t.review ? reviewNote(ctx, t.review) : ''}
      </article>`)}
    </div>
  </div>
</section>

<section class="section" id="detox" aria-labelledby="detox-title">
  <div class="container container--measure prose">
    <p class="eyebrow">Detox programmes</p>
    <h2 id="detox-title">What “detox” means here, honestly</h2>
    <p>At a naturopathy clinic, a detox programme usually means a short, supervised period of simple eating, good hydration, rest and therapies. Some people find that this kind of structured reset helps them start healthier habits.</p>
    <p>It is not a treatment that removes specific toxins. Your liver and kidneys already clear waste from the body, and there is little scientific evidence that special detox diets remove “toxins”. Be cautious of any programme that promises otherwise.</p>
    <h3>Talk to your doctor before any fasting or restricted diet if you</h3>
    <ul>
      <li>have diabetes or take medicines that lower blood sugar;</li>
      <li>are pregnant or breastfeeding;</li>
      <li>have kidney, liver or heart disease, or take regular medicines;</li>
      <li>have had an eating disorder, or are under 18.</li>
    </ul>
    <p>Ask the clinic exactly what its programme involves for you: how long it lasts, what you will eat, which therapies are included and what it costs.</p>
  </div>
</section>

${faqSection(faqs, { title: 'Naturopathy questions', lead: 'Short answers first, with links to more detail.' })}

<section class="section section--tight">
  <div class="container container--measure">${sourceList(sources)}</div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Book a naturopathy consultation', text: 'Send a request and the clinic will call you to agree a time. Prefer to talk now? Call or message on WhatsApp.' })}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, {
        nodes: [serviceNode(this, {
          name: 'Naturopathy consultations and therapies',
          serviceType: 'Naturopathy',
          description: 'Consultation-led naturopathy in Pallikaranai, Chennai: diet and lifestyle guidance, yoga and natural therapies such as hydrotherapy, mud packs, cupping, acupuncture, acupressure, reflexology and therapeutic massage.',
        })],
      }),
    };
  },
};

