import { html, raw, attrs, a, isPublished } from './html.mjs';
import { icon } from './icons.mjs';
import { site, business, practitioner, maps, analytics } from '../site.config.mjs';
import { primaryNav, footerNav } from '../data/navigation.mjs';
import { signOff, formatDate } from './sign-off.mjs';

export const BOOK_HREF = '/contact#enquiry';

/** "Reviewed by … · Last reviewed …" at the foot of approved clinical pages (articles show it under the title). Matches the page's JSON-LD. */
const reviewLine = (ctx, page) => {
  const s = signOff(ctx, page);
  if (!page.clinical || page.type === 'article' || !s.approved) return '';
  const who = s.byPractitioner ? html`${a(practitioner.path, practitioner.name)}, ${practitioner.qualificationsDisplay}` : s.by;
  return html`<div class="container"><p class="review-line">Reviewed by ${who} · Last reviewed ${formatDate(s.on)}</p></div>`;
};

/** Inline boot script: swaps no-js → js before first paint (its SHA-256 is added to the CSP by the build). */
export const BOOT_SCRIPT = "document.documentElement.className=document.documentElement.className.replace('no-js','js');";

const LOGO_RATIO = 2.8369; // trimmed logo width / height

// Logo files are 120 px and 180 px tall: 2x and 3x of the 56-60 px display height.
export const logo = (ctx, { height = 56 } = {}) => html`<img src="${ctx.asset('img/hars-wellness-logo-120.png')}" srcset="${ctx.asset('img/hars-wellness-logo-120.png')} 2x, ${ctx.asset('img/hars-wellness-logo-180.png')} 3x" width="${Math.round(height * LOGO_RATIO)}" height="${height}" alt="Har’s Wellness - Naturopathy and Aesthetic">`;

const navItem = (page, item) => {
  if (!item.children) {
    if (!isPublished(item.path)) return '';
    return html`<li class="site-nav__item"><a class="site-nav__link" href="${item.path}"${attrs({ 'aria-current': page.path === item.path ? 'page' : null })}>${item.label}</a></li>`;
  }
  const children = item.children.filter((c) => isPublished(c.path));
  const parentPublished = isPublished(item.path);
  if (!children.length) return parentPublished ? navItem(page, { path: item.path, label: item.label }) : '';
  const current = page.path === item.path || children.some((c) => c.path === page.path);
  const panelId = `nav-${item.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  // When the hub page is published the label is a link and the chevron is a separate disclosure button;
  // otherwise the whole label is the disclosure button.
  const group = parentPublished
    ? html`<a class="site-nav__parent" href="${item.path}"${attrs({ 'aria-current': page.path === item.path ? 'page' : null })}>${item.label}</a>
      <button class="site-nav__sub-toggle" type="button" aria-expanded="false" aria-controls="${panelId}"><span class="visually-hidden">Show ${item.label.toLowerCase()} menu</span>${icon('chevronDown')}</button>`
    : html`<button class="site-nav__sub-toggle site-nav__sub-toggle--label" type="button" aria-expanded="false" aria-controls="${panelId}">${item.label}${icon('chevronDown')}</button>`;
  return html`<li class="site-nav__item site-nav__item--has-sub${current ? ' is-current' : ''}">
    <div class="site-nav__group">
      ${group}
    </div>
    <div class="site-nav__panel" id="${panelId}">
      <ul class="site-nav__panel-list">
        ${children.map((c) => html`<li><a href="${c.path}"${attrs({ 'aria-current': page.path === c.path ? 'page' : null })}>${c.label}<span>${c.desc}</span></a></li>`)}
      </ul>
    </div>
  </li>`;
};

export const header = (ctx, page) => html`
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="/"${attrs({ 'aria-current': page.path === '/' ? 'page' : null })}>${logo(ctx, { height: 56 })}</a>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul class="site-nav__list">
        ${primaryNav.map((item) => navItem(page, item))}
      </ul>
      <div class="site-nav__extras">
        <a class="btn btn--primary btn--block" href="${BOOK_HREF}" data-event="book_click">${icon('calendar')}Book appointment</a>
        <a class="btn btn--secondary btn--block" href="${business.phone.href}" data-event="call_click">${icon('phone')}Call ${business.phone.display}</a>
        <a class="btn btn--secondary btn--block" href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">${icon('whatsapp')}WhatsApp the clinic</a>
        <p class="nav-hours">${business.hoursSummary} · ${business.closedSummary}</p>
      </div>
    </nav>
    <a class="btn btn--primary btn--sm site-header__cta" href="${BOOK_HREF}" data-event="book_click">Book appointment</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${icon('menu', { className: 'icon-menu' })}${icon('close', { className: 'icon-close' })}<span>Menu</span></button>
  </div>
</header>`;

/** Crumbs whose page is not in this build are dropped (the current page is always kept). */
export const visibleTrail = (trail) => (trail || []).filter((c, i, all) => i === all.length - 1 || isPublished(c.path));

export const breadcrumbs = (fullTrail) => {
  const trail = visibleTrail(fullTrail);
  if (trail.length < 2) return '';
  return html`<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>
    ${trail.map((c, i) => (i === trail.length - 1
      ? html`<li><span aria-current="page">${c.name}</span></li>`
      : html`<li><a href="${c.path}">${c.name}</a></li>`))}
  </ol></nav>`;
};

const linkGroup = (group) => {
  const links = group.links.filter((l) => isPublished(l.path));
  if (!links.length) return '';
  return html`<div><h2>${group.title}</h2><ul class="footer-list">${links.map((l) => html`<li><a href="${l.path}">${l.label}</a></li>`)}</ul></div>`;
};

export const footer = (ctx) => {
  const year = new Date().getFullYear();
  const years = site.copyrightStartYear >= year ? String(year) : `${site.copyrightStartYear}-${year}`;
  return html`
<footer class="site-footer on-dark">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="/">${logo(ctx, { height: 60 })}</a>
        <p>${business.fullName}, Pallikaranai, Chennai. Consultations with ${practitioner.name} (${practitioner.qualificationsDisplay}).</p>
        <div class="footer-social">
          ${business.social.map((s) => html`<a href="${s.href}" rel="noopener me" aria-label="${s.label} ${s.handle}">${icon(s.label.toLowerCase())}</a>`)}
        </div>
      </div>
      <div class="footer-contact">
        <h2>Visit &amp; contact</h2>
        <p><span class="label">Address</span>${business.address.streetAddress}, ${business.address.landmarkInline}, ${business.address.locality}, ${business.address.city} ${business.address.postalCode}</p>
        <p><span class="label">Hours</span>${business.hoursSummary}<br>${business.closedSummary}. ${business.visitNote}</p>
        <p><span class="label">Phone &amp; WhatsApp</span><a href="${business.phone.href}" data-event="call_click">${business.phone.display}</a> · <a href="${business.whatsapp.href}" rel="noopener" data-event="whatsapp_click">WhatsApp</a></p>
        <p><span class="label">E-mail</span><!--email_off--><a href="mailto:${business.email}">${business.email}</a><!--/email_off--></p>
        <p><a href="${maps.directionsHref}" rel="noopener" data-event="directions_click">Directions in Google Maps</a></p>
      </div>
      ${footerNav.map(linkGroup)}
    </div>
    <div class="footer-legal">
      <p>© ${years} ${site.name}. ${a('/privacy', 'Privacy notice')}</p>
      <p>Website by <a href="https://techsnapie.com/" rel="noopener">Techsnapie Solutions</a></p>
    </div>
  </div>
</footer>`;
};

export const actionBar = () => html`
<nav class="action-bar" aria-label="Quick actions" data-action-bar>
  <a href="${business.phone.href}" data-event="call_click">${icon('phone')}Call</a>
  <a href="${maps.directionsHref}" rel="noopener" data-event="directions_click">${icon('directions')}Directions</a>
  <a class="action-bar__primary" href="${BOOK_HREF}" data-event="book_click">${icon('calendar')}<span>Book<span class="action-bar__more"> appointment</span></span></a>
</nav>`;

/** Full HTML document for a page. */
export const documentShell = (ctx, page, { body, jsonld }) => {
  const canonical = `${site.origin}${page.path}`;
  const ogImage = `${site.origin}${ctx.asset('img/og-hars-wellness.jpg')}`;
  const draft = ctx.isDraft(page);
  // Every page of a preview build is noindex (approved or not); production pages are indexable unless they opt out.
  const robots = page.robots || (draft || ctx.mode === 'preview' ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
  // Google Analytics only in production builds: previews (local or Pages preview links) never reach the live property.
  const ga4 = ctx.mode === 'production' ? analytics.ga4?.measurementId || null : null;
  return html`<!DOCTYPE html>
<html lang="${site.language}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${page.title}</title>
<meta name="description" content="${page.description}">
${page.robots && page.robots.includes('noindex') ? '' : html`<link rel="canonical" href="${canonical}">`}
<meta name="robots" content="${robots}">
<meta name="theme-color" content="${site.themeColor}">
<meta name="format-detection" content="telephone=no">
<link rel="preload" href="${ctx.asset('fonts/figtree-latin-var.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${ctx.asset('fonts/newsreader-latin-500.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ctx.asset('css/site.css')}">
<script>${raw(BOOT_SCRIPT)}</script>
<link rel="icon" href="/favicon.ico" sizes="32x32 48x48">
<link rel="icon" href="${ctx.asset('img/icon-192.png')}" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="${page.type === 'article' ? 'article' : 'website'}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="${site.locale}">
<meta property="og:title" content="${page.ogTitle || page.title}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Har’s Wellness logo beside a portrait of ${practitioner.name}">
<meta name="twitter:card" content="summary_large_image">
${jsonld ? html`<script type="application/ld+json">${raw(JSON.stringify(jsonld).replace(/</g, '\\u003c'))}</script>` : ''}
<script src="${ctx.asset('js/site.js')}" defer></script>
${(page.scripts || []).map((s) => html`<script src="${ctx.asset(`js/${s}`)}" defer></script>`)}
</head>
<body class="page-${page.id}"${attrs({
    'data-ga4': ga4,
    'data-page-group': page.group || 'other',
    'data-analytics-path': page.analyticsPath || page.path,
    'data-analytics-title': page.analyticsTitle || null,
    'data-events': analytics.firstParty ? '/api/event' : null,
  })}>
<a class="skip-link" href="#main">Skip to main content</a>
${draft ? html`<aside class="review-banner" aria-label="Preview notice"><strong>Preview draft:</strong> awaiting ${page.clinical ? 'clinical sign-off by the practitioner' : 'owner review'}. Not published and not indexed.</aside>` : ''}
${header(ctx, page)}
<main id="main" tabindex="-1">
${body}
${reviewLine(ctx, page)}
</main>
${footer(ctx)}
${actionBar()}
</body>
</html>`;
};
