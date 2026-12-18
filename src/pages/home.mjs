import { html, a, isPublished } from '../lib/html.mjs';
import { icon } from '../lib/icons.mjs';
import { business, practitioner } from '../site.config.mjs';
import { services } from '../data/services.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { portrait, portraitSquare, sectionHead, faqList, visitBlock, ctaBand, readCards, BOOK_HREF } from '../lib/components.mjs';
import { pageGraph, personNode } from '../lib/schema.mjs';

export default {
  id: 'home',
  path: '/',
  output: 'index.html',
  navLabel: 'Home',
  group: 'home',
  title: 'Naturopathy & Aesthetic Clinic in Pallikaranai, Chennai - Har’s Wellness',
  description: 'Naturopathy, women’s wellness and PCOS support, yoga and natural facial care with Dr. Thamaraiselvi P (BNYS) in Pallikaranai, Chennai. Call +91 84383 59528.',
  updated: '2026-12-18',
  sitemap: { priority: '1.0' },

  render(ctx) {
    const articles = ctx.pagesWhere((p) => p.type === 'article').slice(0, 3);
    const homeFaqs = getFaqs(['how-to-book', 'walk-in', 'where-is-the-clinic', 'fees', 'what-is-naturopathy']);

    const body = html`
<section class="hero" aria-labelledby="hero-title">
  <div class="container hero__grid">
    <div class="hero__content">
      <h1 id="hero-title" class="hero__title">
        <span class="hero__kicker">Naturopathy &amp; aesthetic clinic in Pallikaranai, Chennai</span><span class="visually-hidden"> - </span>
        <span class="hero__tagline">Natural care. <em>Healthy skin.</em> Holistic wellness.</span>
      </h1>
      <p class="hero__lead">Personalised naturopathy, women’s wellness and PCOS support, yoga and gentle facial treatments with ${practitioner.name} (${practitioner.qualificationsDisplay}).</p>
      <div class="hero__actions">
        <a class="btn btn--primary" href="${BOOK_HREF}" data-event="book_click">${icon('calendar')}Book appointment</a>
        <a class="btn btn--secondary" href="${business.phone.href}" data-event="call_click">${icon('phone')}Call now</a>
        <a class="btn btn--secondary" href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">${icon('whatsapp')}WhatsApp</a>
      </div>
      <ul class="hero__facts">
        <li>${icon('pin')}<span><strong>Pallikaranai, Chennai</strong>${business.address.streetAddress}, ${business.address.landmarkInline}</span></li>
        <li>${icon('clock')}<span><strong>Mon-Sat, 9 am - 8 pm</strong>${business.closedSummary}. ${business.visitNote}</span></li>
      </ul>
    </div>
    <div class="hero__media">
      <div class="portrait-arch">${portrait(ctx, { eager: true })}</div>
      <div class="glass-panel">
        <p class="glass-panel__label">Your doctor</p>
        <p class="glass-panel__name">${practitioner.name}</p>
        <p class="glass-panel__meta">BNYS (${practitioner.bnysFullForm}), DCC</p>
        ${isPublished(practitioner.path) ? html`<a class="text-link" href="${practitioner.path}">Meet the doctor${icon('arrowRight')}</a>` : ''}
      </div>
    </div>
  </div>
</section>

<section class="section section--white" aria-labelledby="services-title">
  <div class="container">
    <div class="section-head section-head__row">
      <div>
        <p class="eyebrow">Services</p>
        <h2 id="services-title">Care at Har’s Wellness</h2>
        <p class="lead">Every plan starts with a conversation about your health, your routine and what you would like to change.</p>
      </div>
      ${isPublished('/services') ? html`<a class="text-link" href="/services">Compare all services${icon('arrowRight')}</a>` : ''}
    </div>
    <ol class="service-index service-index--2">
      ${services.map((s, i) => {
        const inner = html`
          <span class="service-row__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3>${s.name}</h3>
          ${isPublished(s.path) ? html`<span class="service-row__arrow" aria-hidden="true">${icon('arrowRight')}</span>` : ''}
          <p>${s.summary}</p>
          <p class="service-row__tags">${s.tags.join(' · ')}</p>`;
        return html`<li>${isPublished(s.path) ? html`<a class="service-row" href="${s.path}">${inner}</a>` : html`<div class="service-row">${inner}</div>`}</li>`;
      })}
    </ol>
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
          <li>${icon('pin')}<span>Naturopathy doctor at Har’s Wellness, Pallikaranai</span></li>
        </ul>
        <p>Consultations start with listening. Dr. Thamaraiselvi asks about your health history, medicines, food, sleep, activity and stress before suggesting anything, then explains each option clearly, including what it can and cannot do, so you can decide what is right for you.</p>
        ${isPublished(practitioner.path) ? html`<p><a class="text-link" href="${practitioner.path}">More about Dr. Thamaraiselvi${icon('arrowRight')}</a></p>` : ''}
      </div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="approach-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Our approach', title: 'Natural care that works alongside your doctor', id: 'approach-title' })}
    <div class="pillars">
      <div class="pillar">
        <h3>Listen first</h3>
        <p>Your first consultation covers your health history, current medicines, daily routine and goals, not just your symptoms.</p>
      </div>
      <div class="pillar">
        <h3>A plan that fits your life</h3>
        <p>Diet and lifestyle guidance, yoga and suitable therapies, explained in plain language and reviewed as you go.</p>
      </div>
      <div class="pillar">
        <h3>Safe alongside medical care</h3>
        <p>Keep taking prescribed medicines. Naturopathy and lifestyle care support medical treatment; they do not replace it.</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--white" aria-labelledby="visit-steps-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Your first visit', title: 'What to expect, step by step', id: 'visit-steps-title' })}
    <ol class="steps">
      <li><h3>Send a request or call</h3><p>Use the enquiry form, phone or WhatsApp. The clinic will contact you to agree a time.</p></li>
      <li><h3>Come to the clinic</h3><p>${business.address.streetAddress}, ${business.address.landmarkInline}. ${business.visitNote}</p></li>
      <li><h3>Your consultation</h3><p>Bring a list of your medicines and any recent reports. Talk through your goals and options.</p></li>
      <li><h3>Decide your plan</h3><p>Choose what you want to go ahead with, and ask about fees before you start.</p></li>
    </ol>
    <div class="section-gap">${ctaBand({ title: 'Ready to talk to the clinic?' })}</div>
  </div>
</section>

${articles.length ? html`
<section class="section" aria-labelledby="learn-title">
  <div class="container">
    <div class="section-head section-head__row">
      <div>
        <p class="eyebrow">Knowledge Centre</p>
        <h2 id="learn-title">Clear, careful health information</h2>
        <p class="lead">Plain-language guides to help you prepare questions for your consultation.</p>
      </div>
      ${isPublished('/knowledge-centre') ? html`<a class="text-link" href="/knowledge-centre">All guides${icon('arrowRight')}</a>` : ''}
    </div>
    ${readCards(articles)}
  </div>
</section>` : ''}

<section class="section section--white" aria-labelledby="faq-title">
  <div class="container grid grid--aside-left">
    <div class="section-head">
      <p class="eyebrow">Before you visit</p>
      <h2 id="faq-title">Common questions</h2>
      <p>Short answers to what people usually ask first.</p>
      ${isPublished('/faq') ? html`<p><a class="text-link" href="/faq">See all questions${icon('arrowRight')}</a></p>` : ''}
    </div>
    ${faqList(homeFaqs)}
  </div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">
    ${visitBlock({ titleId: 'visit-title' })}
  </div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, { nodes: [personNode(ctx)] }),
    };
  },
};
