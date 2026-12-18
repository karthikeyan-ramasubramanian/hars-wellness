import { html, a, isPublished } from './html.mjs';
import { icon } from './icons.mjs';
import { business, practitioner } from '../site.config.mjs';
import { faqList, ctaBand, readCards, sourceList, pageHero, cite, bookActions } from './components.mjs';
import { sourceSet } from '../data/sources.mjs';
import { signOff, formatDate } from './sign-off.mjs';

export { formatDate };

/** Building blocks shared by service pages and Knowledge Centre articles. */


/** Link with arrow, rendered only when the target page is part of this build. */
export const textLink = (path, text) => (isPublished(path.split('#')[0]) ? html`<a class="text-link" href="${path}">${text}${icon('arrowRight')}</a>` : '');

/** Book link that preselects the enquiry topic (contact form reads ?topic=). */
export const bookHref = (topic) => (topic ? `/contact?topic=${encodeURIComponent(topic)}#enquiry` : '/contact#enquiry');

/** Book (topic preselected), Call, WhatsApp. */
export const serviceActions = (topic, label = 'Book a consultation') => html`
<div class="actions actions--hero">
  <a class="btn btn--primary" href="${bookHref(topic)}" data-event="book_click">${icon('calendar')}${label}</a>
  <a class="btn btn--secondary" href="${business.phone.href}" data-event="call_click">${icon('phone')}Call<span class="btn__extra"> ${business.phone.display}</span></a>
  <a class="btn btn--secondary" href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">${icon('whatsapp')}WhatsApp</a>
</div>`;

/** Key facts a visitor needs before enquiring: who, where, fees, how. */
export const glance = (items, { label = 'At a glance' } = {}) => html`
<aside class="glance" aria-label="${label}">
  <p class="glance__title">${label}</p>
  <dl>${items.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
</aside>`;

export const whoProvides = () => html`${a(practitioner.path, practitioner.name)} (${practitioner.qualificationsDisplay}), naturopathy doctor`;
export const whereText = () => html`${business.address.streetAddress}, ${business.address.landmarkInline}, ${business.address.locality}`;
export const feesText = () => html`Fees depend on the consultation or treatment. Ask the clinic by phone or WhatsApp before you book.`;

export const onThisPage = (items, { title = 'On this page' } = {}) => html`
<nav class="toc" aria-label="${title}">
  <h2>${title}</h2>
  <ol>${items.map(([id, label]) => html`<li><a href="#${id}">${label}</a></li>`)}</ol>
</nav>`;

/** FAQ block for service pages: short answers first, link to the full FAQ. */
export const faqSection = (items, { title = 'Questions people ask', id = 'questions', lead = '', tone = 'white' } = {}) => html`
<section class="section section--${tone}" aria-labelledby="${id}-title" id="${id}">
  <div class="container grid grid--aside-left">
    <div class="section-head">
      <p class="eyebrow">FAQs</p>
      <h2 id="${id}-title">${title}</h2>
      ${lead ? html`<p>${lead}</p>` : ''}
      ${isPublished('/faq') ? html`<p>${textLink('/faq', 'All questions')}</p>` : ''}
    </div>
    ${faqList(items)}
  </div>
</section>`;

/** Small checklist with tick icons. */
export const checkList = (items, { className = '' } = {}) => html`<ul class="check-list ${className}">${items.map((i) => html`<li>${icon('check')}<span>${i}</span></li>`)}</ul>`;

/** Honest "what it cannot do" list. */
export const limitList = (items) => html`<ul class="limit-list">${items.map((i) => html`<li>${icon('info')}<span>${i}</span></li>`)}</ul>`;

/* ------------------------------------------------------------------ */
/* Articles                                                            */
/* ------------------------------------------------------------------ */

export const articleSources = (keys) => sourceSet(keys, cite);

export const articleMeta = (ctx, page) => {
  const s = signOff(ctx, page);
  return html`<div class="article-meta">
    ${page.readingMinutes ? html`<span>${page.readingMinutes} min read</span>` : ''}
    ${s.approved
    ? html`<span><strong>Reviewed by</strong> ${s.byPractitioner ? html`${a(practitioner.path, practitioner.name)}, ${practitioner.qualifications[0]}` : s.by}, on ${formatDate(s.on)}</span>`
    : html`<span><strong>Draft:</strong> awaiting clinical review, not published</span>`}
    ${s.approved && page.updated && page.updated > s.on ? html`<span>Updated ${formatDate(page.updated)}</span>` : ''}
  </div>`;
};

/** How guides are written: shown at the end of every article. */
export const editorialNote = () => html`
<aside class="editorial-note" aria-labelledby="about-guide">
  <h2 id="about-guide">About this guide</h2>
  <p>Har’s Wellness writes guides to help you understand your options and prepare questions for your own doctor. Each guide is checked against the sources listed, reviewed by the clinic’s doctor before it is published, and updated when guidance changes. Drafts may be prepared with the help of writing tools; nothing is published without that review.</p>
  <p>This is general information, not a diagnosis or a personal treatment plan.${isPublished('/knowledge-centre') ? html` Read more about ${a('/knowledge-centre#editorial-policy', 'how we write health information')}.` : ''}</p>
</aside>`;

/** Service callout inside an article: how the clinic can help, with booking. */
export const serviceCallout = ({ title, text, path, linkText, topic }) => html`
<aside class="service-callout" aria-label="${title}">
  <p class="service-callout__title">${title}</p>
  <p>${text}</p>
  <div class="actions">
    <a class="btn btn--primary btn--sm" href="${bookHref(topic)}" data-event="book_click">${icon('calendar')}Book a consultation</a>
    ${isPublished(path) ? html`<a class="btn btn--secondary btn--sm" href="${path}">${linkText}${icon('arrowRight')}</a>` : ''}
  </div>
</aside>`;

/** Full article page body. */
export const articleBody = (ctx, page, { lead, keyPoints, toc, content, sources, related = [], callout }) => {
  const relatedPages = ctx.pagesWhere((p) => related.includes(p.id));
  return html`
<article class="article">
  ${pageHero({ trail: page.trail, eyebrow: page.topic, title: page.h1, lead, after: articleMeta(ctx, page), className: 'page-hero--article' })}
  <div class="section section--tight-top">
    <div class="container container--narrow prose article__body">
      ${keyPoints ? html`<div class="key-points"><h2>Key points</h2><ul>${keyPoints.map((k) => html`<li>${k}</li>`)}</ul></div>` : ''}
      ${toc ? onThisPage(toc) : ''}
      ${content}
      ${callout ? serviceCallout(callout) : ''}
      ${sources && sources.length ? sourceList(sources) : ''}
      ${editorialNote()}
    </div>
  </div>
</article>
${relatedPages.length ? html`
<section class="section section--white" aria-labelledby="related-title">
  <div class="container">
    <div class="section-head"><p class="eyebrow">Keep reading</p><h2 id="related-title">Related guides</h2></div>
    ${readCards(relatedPages)}
  </div>
</section>` : ''}
<section class="section">
  <div class="container">${ctaBand({ title: 'Questions about your own situation?', text: 'Talk it through with the clinic. Send a request and the clinic will call you back, or call or message on WhatsApp.' })}</div>
</section>`;
};

export { bookActions };
