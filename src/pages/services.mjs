import { html, isPublished } from '../lib/html.mjs';
import { icon } from '../lib/icons.mjs';
import { site } from '../site.config.mjs';
import { services } from '../data/services.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand } from '../lib/components.mjs';
import { faqSection, serviceActions, bookHref } from '../lib/page-kit.mjs';
import { pageGraph } from '../lib/schema.mjs';

const byId = Object.fromEntries(services.map((s) => [s.id, s]));
const fit = [
  ['Help with eating habits, weight, digestion, stress or sleep', 'naturopathy'],
  ['Support with PCOS or irregular cycles, alongside your gynaecologist', 'pcos'],
  ['A relaxing, hands-on facial that leaves skin looking refreshed', 'facial-lifting'],
  ['Cleansing, hydration, a peel or another skin treatment', 'aesthetic'],
  ['Gentle movement, breathing and relaxation, for you or your child', 'yoga'],
];

const serviceName = (s) => (isPublished(s.path) ? html`<a href="${s.path}">${s.name}</a>` : s.name);

export default {
  id: 'services',
  path: '/services',
  group: 'services',
  title: 'Services: Naturopathy, Yoga, PCOS & Facial Care - Har’s Wellness',
  description: 'Compare services at Har’s Wellness, Pallikaranai: naturopathy consultations, PCOS lifestyle support, manual facial lifting, skin care and yoga sessions.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }],

  render(ctx) {
    const faqs = getFaqs(['how-to-book', 'fees', 'first-visit-bring', 'stop-medicines']);
    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Services',
  title: 'Services at Har’s Wellness',
  lead: 'Naturopathy, women’s wellness, facial care and yoga in Pallikaranai, Chennai. Every service starts with a conversation about your health and what you would like to change.',
  after: serviceActions(null, 'Book appointment'),
})}

<section class="section section--white" aria-labelledby="fit-title">
  <div class="container container--measure flow">
    <p class="eyebrow">Where to start</p>
    <h2 id="fit-title">Which service fits what you are looking for?</h2>
    <section class="table-wrap" tabindex="0" aria-labelledby="fit-caption">
      <table class="compare">
        <caption id="fit-caption">Find a starting point</caption>
        <thead><tr><th scope="col">If you are looking for…</th><th scope="col">Start with</th></tr></thead>
        <tbody>
          ${fit.map(([need, id]) => html`<tr><td>${need}</td><td>${serviceName(byId[id])}</td></tr>`)}
        </tbody>
      </table>
    </section>
    <p>Not sure? Book a naturopathy consultation. The doctor will talk through your concerns and suggest what may help, including when another kind of doctor is the right first step.</p>
  </div>
</section>

<section class="section" aria-labelledby="all-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'All services', title: 'What each service involves', id: 'all-title' })}
    <div class="service-cards">
      ${services.map((s) => html`
      <article class="service-card" aria-labelledby="svc-${s.id}">
        <h3 id="svc-${s.id}">${serviceName(s)}</h3>
        <p>${s.summary}</p>
        <p class="service-row__tags">${s.tags.join(' · ')}</p>
        <div class="service-card__actions">
          ${isPublished(s.path) ? html`<a class="text-link" href="${s.path}">Read more<span class="visually-hidden"> about ${s.name}</span>${icon('arrowRight')}</a>` : ''}
          <a class="text-link" href="${bookHref(s.topic)}" data-event="book_click">Book<span class="visually-hidden">: ${s.name}</span>${icon('calendar')}</a>
        </div>
      </article>`)}
    </div>
  </div>
</section>

${faqSection(faqs, { title: 'Before you book' })}

<section class="section">
  <div class="container">${ctaBand()}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    const published = services.filter((s) => isPublished(s.path));
    return {
      body,
      jsonld: pageGraph(ctx, this, {
        type: 'CollectionPage',
        nodes: published.length ? [{
          '@type': 'ItemList',
          '@id': `${site.origin}/services#list`,
          itemListElement: published.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${site.origin}${s.path}` })),
        }] : [],
      }),
    };
  },
};
