import { html, isPublished } from '../lib/html.mjs';
import { icon } from '../lib/icons.mjs';
import { site, practitioner } from '../site.config.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, portrait } from '../lib/components.mjs';
import { serviceActions, textLink, checkList } from '../lib/page-kit.mjs';
import { pageGraph, personNode } from '../lib/schema.mjs';

export default {
  id: 'doctor',
  path: practitioner.path,
  group: 'doctor',
  title: 'Dr. Thamaraiselvi P, BNYS - Naturopathy Doctor | Har’s Wellness',
  description: 'Dr. Thamaraiselvi P (BNYS, DCC) is the naturopathy doctor at Har’s Wellness, Pallikaranai. Qualifications, approach to care and how to book a consultation.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }, { name: practitioner.name, path: practitioner.path }],

  render(ctx) {
    const focus = [
      ['/naturopathy', 'Naturopathy consultations', 'Diet and lifestyle guidance and natural therapies, planned around your health history.'],
      ['/pcos-lifestyle-support', 'Women’s wellness and PCOS', 'Nutrition, activity, sleep and stress support alongside your gynaecologist’s care.'],
      ['/naturopathy#detox', 'Diet and detox programmes', 'Structured, supervised programmes, explained honestly and with clear limits.'],
      ['/yoga', 'Yoga and relaxation', 'Guided yoga and breathing, adapted to your health and experience.'],
    ];
    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Naturopathy doctor',
  title: practitioner.name,
  lead: html`Naturopathy doctor at Har’s Wellness, Pallikaranai. Dr. Thamaraiselvi holds a BNYS degree (${practitioner.bnysFullForm}) and a DCC, and sees patients for naturopathy, diet and lifestyle guidance and women’s wellness.`,
  after: serviceActions('consultation', 'Book a consultation'),
  aside: html`<div class="profile-photo">${portrait(ctx, { eager: true, sizes: '(min-width: 1000px) 420px, 80vw' })}</div>`,
  className: 'page-hero--profile',
})}

<section class="section section--white" aria-labelledby="quals-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">Qualifications</p>
      <h2 id="quals-title">Training</h2>
      <ul class="credential-list">
        <li>${icon('graduation')}<span><strong>BNYS (${practitioner.bnysFullForm}).</strong> A degree course in naturopathy and yoga offered by colleges in India.</span></li>
        <li>${icon('graduation')}<span><strong>DCC</strong></span></li>
      </ul>
    </div>
    <div class="flow">
      <p class="eyebrow">Approach</p>
      <h2>How Dr. Thamaraiselvi works</h2>
      <p>Consultations start with listening. Dr. Thamaraiselvi asks about your health history, medicines, food, sleep, activity and stress before suggesting anything.</p>
      <p>Each option is explained in plain language: what it involves, what it can and cannot do, and what it costs. You can then decide what is right for you. Care is planned to work alongside your other doctors, and prescribed medicines are never stopped without the prescribing doctor’s advice.</p>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="focus-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Areas of focus', title: 'What you can see Dr. Thamaraiselvi about', id: 'focus-title' })}
    <ul class="support-list">
      ${focus.map(([path, t, d]) => html`<li><h3>${isPublished(path.split('#')[0]) ? html`<a href="${path}">${t}</a>` : t}</h3><p>${d}</p></li>`)}
    </ul>
  </div>
</section>

<section class="section section--sand" aria-labelledby="ask-title">
  <div class="container container--measure flow">
    <p class="eyebrow">Your consultation</p>
    <h2 id="ask-title">Questions you may want to ask</h2>
    <p>Good care involves your questions. You might ask:</p>
    ${checkList([
      'What can this plan realistically help with, and what can it not?',
      'How will we know whether it is working, and when will we review it?',
      'How many visits might I need, and what will it cost?',
      'Is this safe with my current medicines and health conditions?',
      'When should I see another doctor or specialist?',
    ])}
    ${isPublished('/testimonials') ? html`<p>${textLink('/testimonials', 'Read patient stories')}</p>` : ''}
  </div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Book a consultation with Dr. Thamaraiselvi', text: 'Send a request and the clinic will call you to agree a time. Prefer to talk now? Call or message on WhatsApp.' })}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, { type: 'ProfilePage', extra: { mainEntity: { '@id': practitioner.id }, url: `${site.origin}${practitioner.path}` }, nodes: [personNode(ctx)] }),
    };
  },
};
