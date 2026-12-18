import { html } from '../lib/html.mjs';
import { faqs, faqCategories } from '../data/faqs.mjs';
import { pageHero, faqList, ctaBand } from '../lib/components.mjs';
import { pageGraph, faqMainEntity } from '../lib/schema.mjs';

export default {
  id: 'faq',
  path: '/faq',
  group: 'faq',
  clinical: true,
  title: 'Frequently Asked Questions - Har’s Wellness, Pallikaranai',
  description: 'Answers about visiting Har’s Wellness in Pallikaranai, booking and fees, PCOS and women’s wellness, facial care, yoga and naturopathy safety.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'FAQs', path: '/faq' }],

  render(ctx) {
    const groups = faqCategories
      .map((c) => ({ ...c, items: faqs.filter((f) => f.category === c.id) }))
      .filter((c) => c.items.length);

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Help',
  title: 'Frequently asked questions',
  lead: 'Short, direct answers first, then the details that matter and a link to read more. Can’t find your question? Call or WhatsApp the clinic.',
  after: html`<nav class="topic-nav" aria-label="FAQ topics">${groups.map((g) => html`<a href="#${g.id}">${g.title}</a>`)}</nav>`,
  className: 'page-hero--narrow',
})}

<div class="section section--tight-top">
  <div class="container container--narrow faq-page">
    ${groups.map((g) => html`
    <section class="faq-group" id="${g.id}" aria-labelledby="${g.id}-title">
      <h2 id="${g.id}-title">${g.title}</h2>
      ${faqList(g.items)}
    </section>`)}
  </div>
</div>

<section class="section">
  <div class="container">${ctaBand({ title: 'Still have a question?', text: 'Ask the clinic directly: call or message on WhatsApp, or send a request and the clinic will call you back.' })}</div>
</section>`;

    return {
      body,
      // FAQPage describes the visible questions accurately. Google stopped showing FAQ rich results in 2026,
      // so no search feature is expected from it (docs/SEO_GEO_AEO_STRATEGY.md).
      jsonld: pageGraph(ctx, this, { type: 'FAQPage', extra: { mainEntity: faqMainEntity(groups.flatMap((g) => g.items)) } }),
    };
  },
};
