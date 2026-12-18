import { html } from '../lib/html.mjs';
import { business } from '../site.config.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, reviewNote, notice, sourceList, cite } from '../lib/components.mjs';
import { glance, whereText, feesText, faqSection, checkList, textLink, serviceActions } from '../lib/page-kit.mjs';
import { sourceSet } from '../data/sources.mjs';
import { pageGraph, serviceNode } from '../lib/schema.mjs';

export default {
  id: 'yoga',
  path: '/yoga',
  group: 'service',
  clinical: true,
  title: 'Yoga Classes in Pallikaranai for Adults & Children - Har’s Wellness',
  description: 'Guided yoga, breathing and relaxation sessions for adults and children in Pallikaranai, Chennai: what sessions involve, who they suit and what to bring.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Yoga & wellness', path: '/yoga' }],

  render(ctx) {
    const { list: sources, ref } = sourceSet(['who-physical-activity'], cite);
    const faqs = getFaqs(['yoga-experience', 'yoga-bring', 'yoga-children', 'yoga-pcos']);

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Yoga & wellness',
  title: 'Yoga and wellness sessions in Pallikaranai',
  lead: 'Guided yoga, breathing practice and relaxation for adults and children, adapted to your health and experience. Ask the clinic about the current session formats and timings.',
  after: serviceActions('yoga', 'Enquire about yoga'),
  aside: glance([
    ['Formats', 'Guided sessions for adults and for children'],
    ['Timings', 'No fixed timetable is published. Ask the clinic for current times'],
    ['Guidance', 'The clinic’s doctor holds a BNYS degree, which includes yogic sciences. Ask who leads the session you are interested in.'],
    ['Where', whereText()],
    ['Fees', feesText()],
  ]),
})}

<section class="section section--white" aria-labelledby="session-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'A typical session', title: 'What a session usually includes', id: 'session-title', lead: 'Sessions are adapted to the people in the room, and beginners are welcome.' })}
    <ol class="steps">
      <li><h3>Warm-up</h3><p>Gentle loosening movements for the joints and spine.</p></li>
      <li><h3>Postures</h3><p>Yoga postures (asanas), adapted to your body, fitness and any health conditions.</p></li>
      <li><h3>Breathing</h3><p>Simple breathing practice (pranayama) at a comfortable pace.</p></li>
      <li><h3>Relaxation</h3><p>A few minutes of guided relaxation or meditation to finish.</p></li>
    </ol>
    ${reviewNote(ctx, 'confirm which formats are running now (adults, children, group or one-to-one, online), who leads them, the usual session length, timings and fees.')}
  </div>
</section>

<section class="section" aria-labelledby="suit-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">Who it suits</p>
      <h2 id="suit-title">Yoga for where you are now</h2>
      <p>Any amount of physical activity is better than none,${ref('who-physical-activity')} and yoga can be an enjoyable way to move more. Sessions may suit you if you:</p>
      ${checkList([
        'Are new to yoga and want a guided start',
        'Want gentle, regular activity you can keep up',
        'Would like help with stress, relaxation and sleep routines',
        html`Are managing PCOS and want an active routine: yoga supports activity and well-being, but it is not a standalone cure ${textLink('/pcos-lifestyle-support', 'Women’s wellness support')}`,
        'Are a parent looking for supervised, age-appropriate yoga for your child',
      ])}
    </div>
    <div class="flow">
      <p class="eyebrow">Safety</p>
      <h2>Tell the clinic before you start if you</h2>
      <ul class="plain-list">
        <li>Are pregnant or have recently given birth</li>
        <li>Have had recent surgery or an injury</li>
        <li>Have high blood pressure or a heart condition</li>
        <li>Have back, neck or joint problems</li>
        <li>Get dizzy or faint, or have an eye condition such as glaucoma</li>
      </ul>
      <p>The practice can then be adapted, or you can check with your doctor first.</p>
      ${notice(html`<p><strong>Stop and tell the instructor</strong> if you feel pain, dizziness or breathlessness during a session.</p>`, { tone: 'warm', iconName: 'alert', label: 'During a session' })}
    </div>
  </div>
</section>

<section class="section section--white" id="what-to-bring" aria-labelledby="bring-title">
  <div class="container container--measure flow">
    <p class="eyebrow">Preparing</p>
    <h2 id="bring-title">What to wear and bring</h2>
    ${checkList([
      'Comfortable clothes you can move and stretch in',
      'A water bottle and a small towel',
      'Your own mat, if you have one (ask the clinic whether mats are provided)',
      'An empty-ish stomach: avoid a heavy meal for about two hours before',
      'A few minutes to spare before your first session, to talk about any health conditions',
    ])}
  </div>
</section>

${faqSection(faqs, { title: 'Yoga questions', tone: 'sand' })}

<section class="section section--tight">
  <div class="container container--measure">${sourceList(sources)}</div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Ask about yoga sessions', text: 'Send a request and the clinic will call you back with current formats, timings and fees. Prefer to talk now? Call or message on WhatsApp.', bookLabel: 'Enquire about yoga' })}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, {
        nodes: [serviceNode(this, {
          name: 'Yoga and wellness sessions',
          serviceType: 'Yoga',
          description: 'Guided yoga, breathing practice and relaxation for adults and children in Pallikaranai, Chennai, adapted to health and experience.',
        })],
      }),
    };
  },
};
