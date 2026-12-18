import { html, raw, attrs, a, isPublished } from './html.mjs';
import { icon } from './icons.mjs';
import { business, practitioner, maps } from '../site.config.mjs';
import { breadcrumbs, BOOK_HREF } from './layout.mjs';

/** Responsive practitioner portrait (AVIF → WebP → JPEG). */
export const portrait = (ctx, { sizes = '(min-width: 1000px) 470px, 92vw', alt, eager = false, className = '' } = {}) => {
  const set = (ext) => [360, 540, 720, 861].map((w) => `${ctx.asset(`img/dr-thamaraiselvi-${w}.${ext}`)} ${w}w`).join(', ');
  return html`<picture${attrs({ class: className || null })}>
    <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
    <source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
    <img src="${ctx.asset('img/dr-thamaraiselvi-720.jpg')}" width="861" height="1080" alt="${alt ?? `${practitioner.name}, naturopathy doctor at Har’s Wellness, Pallikaranai`}"${attrs({ loading: eager ? 'eager' : 'lazy', fetchpriority: eager ? 'high' : null, decoding: eager ? 'sync' : 'async' })}>
  </picture>`;
};

export const portraitSquare = (ctx, { size = 192, alt = '', className = '' } = {}) => html`<picture${attrs({ class: className || null })}>
  <source type="image/avif" srcset="${ctx.asset(`img/dr-thamaraiselvi-square-${size}.avif`)} 1x, ${ctx.asset(`img/dr-thamaraiselvi-square-${Math.min(size * 2, 384)}.avif`)} 2x">
  <img src="${ctx.asset(`img/dr-thamaraiselvi-square-${size}.webp`)}" srcset="${ctx.asset(`img/dr-thamaraiselvi-square-${Math.min(size * 2, 384)}.webp`)} 2x" width="${size}" height="${size}" alt="${alt}" loading="lazy" decoding="async">
</picture>`;

/** Inner-page header with breadcrumbs. */
export const pageHero = ({ trail, eyebrow, title, lead, after = '', aside = '', className = '' }) => html`
<section class="page-hero ${className}">
  <div class="container">
    ${breadcrumbs(trail)}
    <div class="${aside ? 'page-hero--split' : ''}">
      <div class="page-hero__inner">
        ${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}
        <h1>${title}</h1>
        ${lead ? html`<p class="lead">${lead}</p>` : ''}
        ${after}
      </div>
      ${aside}
    </div>
  </div>
</section>`;

export const sectionHead = ({ eyebrow, title, lead, id, center = false, level = 2 }) => html`
<div class="section-head${center ? ' section-head--center' : ''}">
  ${eyebrow ? html`<p class="eyebrow">${eyebrow}</p>` : ''}
  ${level === 2 ? html`<h2${attrs({ id })}>${title}</h2>` : html`<h3${attrs({ id })}>${title}</h3>`}
  ${lead ? html`<p class="lead">${lead}</p>` : ''}
</div>`;

/** Primary actions: Book (form), Call, WhatsApp. */
export const bookActions = ({ whatsapp = true, call = true, bookLabel = 'Book appointment', dark = false } = {}) => html`
<div class="actions">
  <a class="btn btn--primary" href="${BOOK_HREF}" data-event="book_click">${icon('calendar')}${bookLabel}</a>
  ${call ? html`<a class="btn ${dark ? 'btn--on-dark' : 'btn--secondary'}" href="${business.phone.href}" data-event="call_click">${icon('phone')}Call ${business.phone.display}</a>` : ''}
  ${whatsapp ? html`<a class="btn ${dark ? 'btn--on-dark' : 'btn--secondary'}" href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">${icon('whatsapp')}WhatsApp</a>` : ''}
</div>`;

/** FAQ accordion: crawlable, keyboard accessible, works without JavaScript. */
export const faqItem = (f, { headingLevel = 3, open = false } = {}) => {
  const q = headingLevel === 3 ? html`<h3 class="faq__q">${f.q}</h3>` : html`<span class="faq__q">${f.q}</span>`;
  const next = f.next && isPublished(f.next.path) ? html`<p>${a(f.next.path, f.next.text, { class: 'text-link' })}</p>` : '';
  return html`<details class="faq" id="${f.id}"${open ? raw(' open') : ''}>
    <summary>${q}<span class="faq__icon" aria-hidden="true">${icon('plus')}</span></summary>
    <div class="faq__a">
      <p class="faq__short">${f.short}</p>
      ${f.more ? f.more() : ''}
      ${next}
    </div>
  </details>`;
};

export const faqList = (items, opts = {}) => html`<div class="faq-list">${items.map((f) => faqItem(f, opts))}</div>`;

/** Plain-text answer for JSON-LD. */
export const faqAnswerText = (f) => {
  const more = f.more ? String(f.more()).replace(/<[^>]+>/g, ' ') : '';
  return `${f.short} ${more}`.replace(/\s+/g, ' ').trim();
};

export const notice = (content, { tone = 'default', iconName = 'info', label } = {}) => html`
<div class="notice${tone !== 'default' ? ` notice--${tone}` : ''}"${attrs({ role: label ? 'note' : null, 'aria-label': label || null })}>
  ${icon(iconName)}<div>${content}</div>
</div>`;

/** Visit details + click-to-load map. Never loads Google until the visitor asks. */
export const visitBlock = ({ headingLevel = 2, title = 'Visit the clinic in Pallikaranai', intro = true, titleId = null } = {}) => {
  const H = headingLevel === 2 ? (t) => html`<h2${attrs({ id: titleId })}>${t}</h2>` : (t) => html`<h3${attrs({ id: titleId })}>${t}</h3>`;
  return html`
<div class="visit">
  <div class="visit__details">
    <p class="eyebrow">Find us</p>
    ${H(title)}
    ${intro ? html`<p class="lead">On Velachery-Tambaram Main Road, between Velachery and Medavakkam, on the floor above FB Cakes.</p>` : ''}
    <dl class="info-list">
      <div>${icon('pin')}<dt>Address</dt><dd><address>${business.address.streetAddress},<br>${business.address.landmark}, ${business.address.locality},<br>${business.address.city}, ${business.address.region} ${business.address.postalCode}</address></dd></div>
      <div>${icon('clock')}<dt>Hours</dt><dd>${business.hoursSummary}<br>${business.closedSummary}<br><strong>${business.visitNote}</strong></dd></div>
      <div>${icon('phone')}<dt>Phone and WhatsApp</dt><dd><a href="${business.phone.href}" data-event="call_click">${business.phone.display}</a></dd></div>
    </dl>
    <div class="actions">
      <a class="btn btn--dark" href="${maps.directionsHref}" rel="noopener" data-event="directions_click">${icon('directions')}Get directions</a>
      <a class="btn btn--secondary" href="${business.phone.href}" data-event="call_click">${icon('phone')}Call before you visit</a>
    </div>
  </div>
  <div class="map-embed" data-map data-map-src="${maps.embedSrc}">
    <div class="map-embed__placeholder">
      <span class="map-embed__pin">${icon('pin')}</span>
      <p><strong>Map of the clinic area.</strong> The interactive map loads from Google only when you ask for it.</p>
      <div class="actions">
        <button class="btn btn--secondary btn--sm" type="button" data-map-load>Show map</button>
        <a class="btn btn--secondary btn--sm" href="${maps.searchHref}" rel="noopener" data-event="directions_click">Open in Google Maps${icon('external')}</a>
      </div>
    </div>
  </div>
</div>`;
};

export const ctaBand = ({ title = 'Talk to the clinic', text = 'Send a request and the clinic will contact you to discuss availability. Prefer to talk now? Call or message on WhatsApp.', bookLabel } = {}) => html`
<div class="cta-band on-dark">
  <div>
    <h2>${title}</h2>
    <p>${text}</p>
  </div>
  ${bookActions({ dark: true, bookLabel })}
</div>`;

/** Knowledge Centre cards from page modules. */
export const readCards = (pages, { level = 3 } = {}) => html`
<div class="card-grid card-grid--3">
  ${pages.filter((p) => isPublished(p.path)).map((p) => html`
  <article class="read-card">
    <p class="read-card__topic">${p.topic}</p>
    ${level === 3 ? html`<h3><a href="${p.path}">${p.cardTitle || p.h1}</a></h3>` : html`<h2><a href="${p.path}">${p.cardTitle || p.h1}</a></h2>`}
    <p>${p.summary}</p>
    <p class="read-card__meta">${p.readingMinutes ? `${p.readingMinutes} min read` : ''}</p>
  </article>`)}
</div>`;

/** Numbered source list for health content. */
export const sourceList = (sources) => html`
<section class="sources" aria-labelledby="sources-heading">
  <h2 id="sources-heading">Sources</h2>
  <ol>
    ${sources.map((s) => html`<li id="src-${s.id}">${s.citation} ${s.url ? html`<a href="${s.url}" rel="noopener">${s.urlLabel || s.url.replace(/^https?:\/\//, '')}</a>` : ''}${s.note ? html` <span class="muted">${s.note}</span>` : ''}</li>`)}
  </ol>
</section>`;

/** Inline citation marker linking to the source list. */
export const cite = (...ids) => html`<sup class="cite">${ids.map((id, i) => html`${i ? ', ' : ''}<a href="#src-${id}" aria-label="Source ${id}">[${id}]</a>`)}</sup>`;

/** Reviewer-only note: visible in preview builds, never rendered in production. */
export const reviewNote = (ctx, content) => (ctx.mode === 'preview'
  ? html`<p class="review-note" role="note"><strong>To confirm before publishing:</strong> ${content}</p>`
  : '');

export { BOOK_HREF };
