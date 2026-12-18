import { html, raw, attrs, a } from './html.mjs';
import { icon } from './icons.mjs';
import { business, turnstile } from '../site.config.mjs';
import { enquiryTopics, callbackTimes } from '../data/services.mjs';
import { LIMITS } from '../../shared/enquiry-rules.mjs';

/**
 * Appointment request form.
 *
 * Works without JavaScript (native validation, POST to /api/enquiry, 303 to a result page).
 * enquiry.js upgrades it: inline validation, error summary, JSON submit, honest success/failure states.
 * Field values never go to analytics.
 */
const errorSlot = (field) => html`<p class="field__error" id="enq-${field}-error" data-error-for="${field}"></p>`;

export const enquiryForm = ({ sourcePage = '/contact', headingLevel = 2 } = {}) => {
  const title = 'Request an appointment';
  const heading = headingLevel === 2
    ? html`<h2 id="enquiry-title" tabindex="-1">${title}</h2>`
    : html`<h3 id="enquiry-title" tabindex="-1">${title}</h3>`;
  return html`
<div class="form-card" id="enquiry" data-enquiry-root>
  <div class="form-card__head">
    <p class="eyebrow">Appointment request</p>
    ${heading}
    <p>Send a request and the clinic will contact you to discuss availability. Your appointment is confirmed only when the clinic agrees a time with you.</p>
  </div>

  <div class="error-summary" data-error-summary tabindex="-1" hidden aria-labelledby="enq-error-title">
    <h3 id="enq-error-title">Please check the form</h3>
    <ul data-error-list></ul>
  </div>

  <form class="form" id="enquiry-form" action="/api/enquiry" method="post" accept-charset="utf-8" data-enquiry-form aria-labelledby="enquiry-title">
    <div class="field" data-field="name">
      <label for="enq-name">Your name</label>
      ${errorSlot('name')}
      <input id="enq-name" name="name" type="text" autocomplete="name" autocapitalize="words" spellcheck="false" required minlength="2" maxlength="${LIMITS.name}" aria-describedby="enq-name-error">
    </div>

    <div class="field" data-field="phone">
      <label for="enq-phone">Mobile number</label>
      <p class="hint" id="enq-phone-hint">The clinic will call or WhatsApp you on this number.</p>
      ${errorSlot('phone')}
      <input id="enq-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="${LIMITS.phoneRaw}" pattern="[0-9 +\\(\\)\\-]{10,24}" aria-describedby="enq-phone-hint enq-phone-error">
    </div>

    <div class="field" data-field="topic">
      <label for="enq-topic">What would you like help with? <span class="optional">(optional)</span></label>
      ${errorSlot('topic')}
      <select id="enq-topic" name="topic" aria-describedby="enq-topic-error">
        <option value="">Not sure yet</option>
        ${enquiryTopics.map((t) => html`<option value="${t.value}">${t.label}</option>`)}
      </select>
    </div>

    <fieldset class="field" data-field="callback" aria-describedby="enq-callback-error">
      <legend>Best time to call you <span class="optional">(optional)</span></legend>
      ${errorSlot('callback')}
      <div class="choice-row">
        ${callbackTimes.map((c, i) => html`<label class="choice"><input type="radio" name="callback" value="${c.value}"${i === 0 ? raw(' checked') : ''}><span>${c.label}</span></label>`)}
      </div>
    </fieldset>

    <div class="field" data-field="note">
      <label for="enq-note">Anything the clinic should know before calling? <span class="optional">(optional)</span></label>
      <p class="hint" id="enq-note-hint">Up to ${LIMITS.note} characters. Please don’t include reports or detailed medical information. You can discuss these in person.</p>
      ${errorSlot('note')}
      <textarea id="enq-note" name="note" rows="3" maxlength="${LIMITS.note}" aria-describedby="enq-note-hint enq-note-error"></textarea>
      <p class="field__count" data-note-count aria-hidden="true"></p>
    </div>

    <div class="field" data-field="consent">
      ${errorSlot('consent')}
      <div class="check">
        <input id="enq-consent" name="consent" type="checkbox" value="yes" required aria-describedby="enq-consent-error">
        <label for="enq-consent">I agree that Har’s Wellness may call or WhatsApp me about this request.</label>
      </div>
    </div>

    <div class="hp-field" aria-hidden="true">
      <label for="enq-extra">Leave this field empty</label>
      <input id="enq-extra" name="hw_extra" type="text" tabindex="-1" autocomplete="off">
    </div>
    <input type="hidden" name="started" value="">
    <input type="hidden" name="idem" value="">
    <input type="hidden" name="page" value="${sourcePage}">
    ${turnstile.siteKey ? html`<div class="cf-turnstile" data-sitekey="${turnstile.siteKey}" data-action="enquiry" data-appearance="interaction-only"></div>` : ''}

    <div class="form-status" data-form-status role="status" aria-live="polite"></div>

    <div class="form-submit">
      <button class="btn btn--primary" type="submit" data-submit>${icon('check')}<span data-submit-label>Send request</span></button>
    </div>
    <p class="form-privacy">Your details go only to Har’s Wellness and are used only to contact you about this request. ${a('/privacy', 'Privacy notice')}</p>
  </form>
  <noscript><p class="form-privacy">If the form does not work in your browser, please call <a href="${business.phone.href}">${business.phone.display}</a>.</p></noscript>
</div>`;
};

export const turnstileScript = () => (turnstile.siteKey
  ? html`<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`
  : '');

/** Result templates cloned by enquiry.js: success only after the server confirms delivery. */
export const formTemplates = () => html`
<template id="enquiry-failure-template">
  <div class="form-alert" tabindex="-1" data-failure>
    ${icon('alert')}
    <div>
      <p><strong data-failure-title>Your request was not sent.</strong> <span data-failure-message></span></p>
      <p>Your details are still in the form. You can try again, or contact the clinic directly:</p>
      <ul>
        <li><a href="${business.phone.href}" data-event="call_click">Call&nbsp;${business.phone.display}</a></li>
        <li><a href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">Message on WhatsApp</a></li>
      </ul>
    </div>
  </div>
</template>
<template id="enquiry-success-template">
  <div class="form-success" data-success>
    <p class="eyebrow">Thank you</p>
    <h2 tabindex="-1" data-success-heading>Request received</h2>
    <p><strong>Your appointment is not yet confirmed.</strong> Your request has been sent to the clinic, and they will contact you by phone or WhatsApp to discuss availability.</p>
    <p class="ref">Reference: <strong data-ref></strong></p>
    <p data-repeat-note hidden>This request had already reached the clinic, so it was not sent twice.</p>
    <p>If you would rather not wait, you can call <a href="${business.phone.href}" data-event="call_click">${business.phone.display}</a> or <a href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">message on WhatsApp</a>. Opening hours: ${business.hoursSummary}; ${business.closedSummary.toLowerCase()}.</p>
  </div>
</template>`;
