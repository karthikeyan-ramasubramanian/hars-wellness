import { html, a } from '../../lib/html.mjs';
import { business } from '../../site.config.mjs';
import { bookActions } from '../../lib/components.mjs';
import { icon } from '../../lib/icons.mjs';

/** Result pages for visitors whose browser submitted the form without JavaScript (HTTP 303 targets). */
export default [
  {
    id: 'enquiry-received',
    path: '/enquiry-received',
    title: 'Request received - Har’s Wellness',
    description: 'Your appointment request has been sent to Har’s Wellness. The clinic will contact you to discuss availability.',
    robots: 'noindex',
    sitemap: false,
    group: 'utility',
    analyticsPath: '/enquiry-received',
    render() {
      return {
        body: html`
<section class="section">
  <div class="container container--narrow">
    <div class="form-success">
      <p class="eyebrow">Thank you</p>
      <h1>Request received</h1>
      <p><strong>Your appointment is not yet confirmed.</strong> Your request has been sent to the clinic, and they will contact you by phone or WhatsApp to discuss availability.</p>
      <p>If you would rather not wait, call <a href="${business.phone.href}" data-event="call_click">${business.phone.display}</a> or <a href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">message on WhatsApp</a>. Opening hours: ${business.hoursSummary}; ${business.closedSummary.toLowerCase()}.</p>
      <p>${a('/', 'Back to the home page')}</p>
    </div>
  </div>
</section>`,
        jsonld: null,
      };
    },
  },
  {
    id: 'enquiry-problem',
    path: '/enquiry-problem',
    title: 'Request not sent - Har’s Wellness',
    description: 'Your appointment request could not be sent. Please try again, or call or WhatsApp Har’s Wellness directly.',
    robots: 'noindex',
    sitemap: false,
    group: 'utility',
    render() {
      return {
        body: html`
<section class="section">
  <div class="container container--narrow">
    <div class="form-alert">
      ${icon('alert')}
      <div>
        <h1>Your request was not sent</h1>
        <p>Some details may be missing or in an unexpected format, or the service may be busy. Nothing has been sent to the clinic.</p>
        <p>Please ${a('/contact#enquiry', 'go back to the form')} and check your details, or contact the clinic directly:</p>
      </div>
    </div>
    <div class="section-gap">${bookActions({ bookLabel: 'Try the form again' })}</div>
  </div>
</section>`,
        jsonld: null,
      };
    },
  },
];
