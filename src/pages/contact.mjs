import { html } from '../lib/html.mjs';
import { icon } from '../lib/icons.mjs';
import { business, maps } from '../site.config.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, faqList, visitBlock } from '../lib/components.mjs';
import { enquiryForm, formTemplates, turnstileScript } from '../lib/enquiry-form.mjs';
import { pageGraph } from '../lib/schema.mjs';

export default {
  id: 'contact',
  path: '/contact',
  output: 'contact.html',
  navLabel: 'Contact',
  group: 'contact',
  title: 'Contact & Book an Appointment - Har’s Wellness, Pallikaranai',
  description: 'Call +91 84383 59528, WhatsApp, or send an appointment request to Har’s Wellness, 214 Velachery-Tambaram Main Road, above FB Cakes, Pallikaranai, Chennai.',
  updated: '2026-12-18',
  scripts: ['enquiry.js'],
  trail: [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }],
  sitemap: { priority: '0.9' },

  render(ctx) {
    const contactFaqs = getFaqs(['how-to-book', 'walk-in', 'first-visit-bring', 'fees', 'nearby-areas', 'opening-hours']);

    const methods = html`
<ul class="method-grid" aria-label="Ways to contact the clinic">
  <li><a class="method" href="${business.phone.href}" data-event="call_click">${icon('phone')}<span class="method__label">Call</span><span class="method__value">${business.phone.display}</span><span class="method__meta">${business.hoursShort}</span></a></li>
  <li><a class="method" href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">${icon('whatsapp')}<span class="method__label">WhatsApp</span><span class="method__value">Message the clinic</span><span class="method__meta">Opens WhatsApp</span></a></li>
  <li><a class="method" href="${maps.directionsHref}" rel="noopener" data-event="directions_click">${icon('directions')}<span class="method__label">Directions</span><span class="method__value">Above FB Cakes</span><span class="method__meta">Velachery-Tambaram Main Road</span></a></li>
  <li><a class="method" href="#enquiry" data-event="book_click">${icon('calendar')}<span class="method__label">Book</span><span class="method__value">Send a request</span><span class="method__meta">The clinic will call you</span></a></li>
</ul>`;

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Contact',
  title: 'Contact and appointments',
  lead: 'Call, WhatsApp or send a request, and the clinic will contact you to discuss availability.',
  after: methods,
  className: 'page-hero--contact',
})}

<section class="section section--tight-top" aria-label="Appointment request">
  <div class="container contact-layout">
    <div class="contact-layout__form">
      ${enquiryForm({ sourcePage: this.path })}
      ${formTemplates()}
    </div>
    <aside class="contact-layout__aside" aria-label="About your request">
      <div class="contact-card">
        <h2>What happens next</h2>
        <ol class="mini-steps">
          <li><strong>The clinic contacts you</strong> by phone or WhatsApp to discuss availability.</li>
          <li><strong>You agree a time together.</strong> Your appointment is confirmed only at this point.</li>
          <li><strong>Call before you visit</strong> in case timings change on the day.</li>
        </ol>
      </div>
      <div class="contact-card">
        <h2>Prefer to talk now?</h2>
        <div class="contact-methods">
          <a class="btn btn--secondary btn--block" href="${business.phone.href}" data-event="call_click">${icon('phone')}Call ${business.phone.display}</a>
          <a class="btn btn--secondary btn--block" href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">${icon('whatsapp')}Message on WhatsApp</a>
        </div>
        <p class="muted small">${business.hoursSummary}. ${business.closedSummary}.</p>
        <p class="muted small">E-mail: <!--email_off--><a href="mailto:${business.email}">${business.email}</a><!--/email_off--> (please don’t send medical reports by e-mail).</p>
      </div>
    </aside>
  </div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">
    ${visitBlock({ titleId: 'visit-title', title: 'How to find the clinic' })}
  </div>
</section>

<section class="section" aria-labelledby="contact-faq-title">
  <div class="container grid grid--aside-left">
    <div class="section-head">
      <p class="eyebrow">Visiting</p>
      <h2 id="contact-faq-title">Questions about visiting</h2>
    </div>
    ${faqList(contactFaqs)}
  </div>
</section>
${turnstileScript()}`;

    return {
      body,
      jsonld: pageGraph(ctx, this, { type: 'ContactPage' }),
    };
  },
};
