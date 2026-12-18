import { html, a } from '../lib/html.mjs';
import { business, site } from '../site.config.mjs';
import { pageHero, reviewNote } from '../lib/components.mjs';
import { pageGraph } from '../lib/schema.mjs';

export default {
  id: 'privacy',
  path: '/privacy',
  navLabel: 'Privacy notice',
  group: 'legal',
  title: 'Privacy Notice - Har’s Wellness',
  description: 'How Har’s Wellness handles the details you share through this website’s appointment request form, analytics and contact links.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Privacy notice', path: '/privacy' }],
  sitemap: { priority: '0.3' },

  render(ctx) {
    const body = html`
${pageHero({ trail: this.trail, eyebrow: 'Privacy', title: 'Privacy notice', lead: 'This notice explains what happens to the details you share through this website, and the choices you have.', className: 'page-hero--narrow' })}

<section class="section section--tight-top">
  <div class="container container--narrow prose">
    ${reviewNote(ctx, html`the owner should confirm the e-mail delivery service used for enquiries, how long enquiry e-mails are kept, and who handles privacy requests. A legal review against India’s Digital Personal Data Protection Act, 2023 and its Rules is recommended before publishing.`)}
    <p class="muted">Last updated: 18 December 2026</p>

    <h2>Who we are</h2>
    <p>${business.fullName} (“the clinic”, “we”) is at ${business.address.streetAddress}, ${business.address.landmarkInline}, ${business.address.locality}, ${business.address.city} ${business.address.postalCode}. You can contact us on <a href="${business.phone.href}">${business.phone.display}</a> or by e-mail at <!--email_off--><a href="mailto:${business.email}">${business.email}</a><!--/email_off-->.</p>

    <h2>The appointment request form</h2>
    <p>When you send a request, we receive:</p>
    <ul>
      <li>your name and mobile number;</li>
      <li>if you choose to tell us: the service you are interested in, the best time to call and a short note.</li>
    </ul>
    <p>We use these details only to contact you about your request and to arrange an appointment. We ask you not to send reports or detailed medical information through the form; you can discuss these with the doctor in person.</p>
    <p>Your request is sent to the clinic’s e-mail inbox through an e-mail delivery service. The website does not keep a database of requests. To stop duplicate and automated submissions, the website briefly keeps scrambled (one-way hashed) technical markers (for example of the mobile number and the connection used) that cannot be turned back into your details. These expire automatically within a day.</p>
    <p>You agree to be contacted by ticking the consent box. You can withdraw that consent at any time by telling us, and we will stop contacting you about the request.</p>

    <h2>Phone, WhatsApp, e-mail and maps</h2>
    <p>The call, WhatsApp, e-mail and directions buttons open your phone’s dialler, WhatsApp, your e-mail app or Google Maps. Anything you send through those services is also handled under their own privacy policies (for example, WhatsApp is run by Meta). The map on our contact pages loads from Google only after you choose “Show map”.</p>

    <h2>Analytics</h2>
    <p>We count how the website is used so we can improve it (for example, how many people tap “Call” or send a request). We use two kinds of measurement:</p>
    <ul>
      <li><strong>Our own counts</strong>, which record only the type of action (such as “call button tapped”), the general section of the website and the general kind of website you came from. They use no cookies and contain no names, numbers or messages.</li>
      <li><strong>Google Analytics 4</strong>, which uses cookies to count visits. We have turned off Google signals and advertising personalisation, we never send form contents to Google, and we replace the addresses of pages about specific health topics with a general label. Google is told only which website you came from, not the full address of the page or any search words.</li>
    </ul>
    <p>If your browser sends a “Global Privacy Control” or “Do Not Track” signal, we do not load analytics. You can also switch analytics off for this browser:</p>
    <p><button class="btn btn--secondary btn--sm" type="button" data-analytics-toggle>Turn off analytics for this browser</button></p>
    <p class="muted small" data-analytics-state aria-live="polite"></p>

    <h2>Who we share details with</h2>
    <p>We do not sell your details or share them for advertising. Service providers that run this website handle data on our behalf: Cloudflare (website hosting and security), our e-mail delivery service (to send your request to our inbox) and Google (analytics). We may share information if the law requires it.</p>

    <h2>How long we keep details</h2>
    <p>We keep enquiry e-mails only as long as we need them to respond to you and arrange your care, and then delete them. Your health records from consultations are handled separately at the clinic.</p>

    <h2>Your rights</h2>
    <p>You can ask us to tell you what details we hold from your enquiry, to correct them, or to delete them, and you can withdraw your consent. Contact us on <a href="${business.phone.href}">${business.phone.display}</a> or at <!--email_off--><a href="mailto:${business.email}">${business.email}</a><!--/email_off-->. If you are not satisfied with our response, you may complain to the Data Protection Board of India.</p>

    <h2>Children</h2>
    <p>The request form is for adults. A parent or guardian can send a request on behalf of a child, for example for children’s yoga.</p>

    <h2>Security</h2>
    <p>The website uses encrypted connections (HTTPS), and requests are sent directly to the clinic’s inbox. No method of sending information over the internet is completely secure, so please keep medical details for your consultation.</p>

    <h2>Changes to this notice</h2>
    <p>If we change how we handle your details, we will update this page and the date above. ${a('/contact', 'Contact us')} if you have any questions.</p>
    <p class="muted small">${site.name} · ${business.address.locality}, ${business.address.city}</p>
  </div>
</section>`;
    return { body, jsonld: pageGraph(ctx, this) };
  },
};
