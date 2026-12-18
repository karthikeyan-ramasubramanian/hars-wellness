import { html, isPublished } from '../lib/html.mjs';
import { icon } from '../lib/icons.mjs';
import { business, practitioner } from '../site.config.mjs';
import { services } from '../data/services.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, reviewNote, portraitSquare } from '../lib/components.mjs';
import { serviceActions, textLink } from '../lib/page-kit.mjs';
import { pageGraph, personNode } from '../lib/schema.mjs';

export default {
  id: 'about',
  path: '/about',
  group: 'about',
  title: 'About Har’s Wellness - Naturopathy & Aesthetic Clinic, Pallikaranai',
  description: 'Har’s Wellness is a naturopathy and aesthetic clinic in Pallikaranai, Chennai, led by Dr. Thamaraiselvi P (BNYS, DCC). How we work and what to expect.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }],

  render(ctx) {
    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'About the clinic',
  title: 'About Har’s Wellness',
  lead: html`A naturopathy and aesthetic clinic on Velachery-Tambaram Main Road in Pallikaranai, Chennai, led by ${practitioner.name} (${practitioner.qualificationsDisplay}). We combine naturopathy, lifestyle guidance, yoga and gentle facial treatments, planned around each person’s health and goals.`,
  after: serviceActions('consultation', 'Book appointment'),
})}

<section class="section section--white" aria-labelledby="purpose-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Why we exist', title: 'Our vision, mission and promise', id: 'purpose-title' })}
    <div class="pillars">
      <div class="pillar"><h3>Vision</h3><p>A healthy, calm community where people live well, stay balanced and feel able to look after their own health.</p></div>
      <div class="pillar"><h3>Mission</h3><p>To guide people towards better health through natural, personalised care that works safely alongside medical treatment.</p></div>
      <div class="pillar"><h3>Promise</h3><p>Gentle, caring and personalised treatment, explained honestly and at a pace that suits you.</p></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="how-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">How we work</p>
      <h2 id="how-title">Principles behind every consultation</h2>
      <p>People come to Har’s Wellness for many reasons: to eat better, sleep better, feel less stressed, look after their skin, or get support with PCOS or a long-term condition. Whatever brings you here, the same principles apply.</p>
    </div>
    <ul class="principles">
      <li><h3>Listen first</h3><p>Your health history, medicines, routine and goals come before any suggestion.</p></li>
      <li><h3>Be honest</h3><p>You hear what each option involves, what it can and cannot do, and what it costs, before you decide.</p></li>
      <li><h3>Work alongside your doctors</h3><p>Natural care complements medical treatment. We never ask you to stop prescribed medicine.</p></li>
      <li><h3>Respect your privacy</h3><p>What you share stays between you and the clinic.${isPublished('/privacy') ? html` Read our ${html`<a href="/privacy">privacy notice</a>`}.` : ''}</p></li>
    </ul>
  </div>
</section>

<section class="section section--sand" aria-labelledby="doctor-title">
  <div class="container">
    <div class="feature">
      <figure class="feature__media">
        ${portraitSquare(ctx, { size: 384, alt: `${practitioner.name} at Har’s Wellness` })}
      </figure>
      <div class="feature__body">
        <p class="eyebrow">Meet the doctor</p>
        <h2 id="doctor-title">${practitioner.name}</h2>
        <ul class="credential-list">
          <li>${icon('graduation')}<span><strong>BNYS</strong> (${practitioner.bnysFullForm})</span></li>
          <li>${icon('graduation')}<span><strong>DCC</strong></span></li>
        </ul>
        <p>Consultations at Har’s Wellness are with Dr. Thamaraiselvi, who plans care around diet, lifestyle, yoga and suitable natural therapies, and explains each option clearly.</p>
        <p>${textLink(practitioner.path, 'More about Dr. Thamaraiselvi')}</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--white" aria-labelledby="offer-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'What we offer', title: 'Care at the clinic', id: 'offer-title' })}
    <ul class="service-index service-index--2">
      ${services.map((s, i) => {
        const inner = html`
          <span class="service-row__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3>${s.name}</h3>
          ${isPublished(s.path) ? html`<span class="service-row__arrow" aria-hidden="true">${icon('arrowRight')}</span>` : ''}
          <p>${s.summary}</p>`;
        return html`<li>${isPublished(s.path) ? html`<a class="service-row" href="${s.path}">${inner}</a>` : html`<div class="service-row">${inner}</div>`}</li>`;
      })}
    </ul>
    ${reviewNote(ctx, html`the previous website listed “areas of excellence” including cancer care, heart, liver, respiratory and neurological diseases, and assessment by pulse, tongue and iris diagnosis. These are not repeated here: claims about treating serious diseases need clinical evidence and regulatory care, and iris diagnosis (iridology) is not a validated test. Please confirm this approach. Ayurveda, shown on the old home page, is also left out because the clinic’s doctor is a BNYS naturopath. Confirm whether Ayurvedic care is offered by a qualified Ayurveda practitioner.`)}
  </div>
</section>

<section class="section" aria-labelledby="who-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">Who we see</p>
      <h2 id="who-title">Adults, women and families</h2>
      <p>Most people who visit are adults looking for diet and lifestyle support, women’s wellness care, facial treatments or yoga. Yoga sessions have also been offered for children, under supervision.</p>
      <p>Har’s Wellness is not an emergency service. For chest pain, breathlessness, severe pain or any emergency, call <a href="tel:108">108</a> or <a href="tel:112">112</a>.</p>
    </div>
    <div class="flow">
      <p class="eyebrow">Visiting</p>
      <h2>Finding the clinic</h2>
      <p>${business.address.streetAddress}, ${business.address.landmarkInline}, ${business.address.locality}, ${business.address.city} ${business.address.postalCode}. ${business.hoursSummary}; ${business.closedSummary.toLowerCase()}. ${business.visitNote}</p>
      ${reviewNote(ctx, 'confirm the floor, whether there is a lift or stairs only, and parking or public transport details before adding access information. Nothing about access is published until confirmed.')}
      <p>${textLink('/contact', 'Directions and contact details')}</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">${ctaBand()}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return { body, jsonld: pageGraph(ctx, this, { type: 'AboutPage', nodes: [personNode(ctx)] }) };
  },
};
