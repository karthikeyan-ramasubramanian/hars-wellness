import { html } from '../lib/html.mjs';
import { business, site } from '../site.config.mjs';
import { pageHero, readCards, ctaBand } from '../lib/components.mjs';
import { pageGraph } from '../lib/schema.mjs';

const TOPICS = [
  { id: 'womens-health', title: 'Women’s health', topic: 'Women’s health', lead: 'PCOS explained clearly, with what lifestyle changes can and cannot do.' },
  { id: 'facial-care', title: 'Facial care', topic: 'Facial care', lead: 'Honest guides to facial massage, face sculpting and how treatments compare.' },
];

export default {
  id: 'knowledge-centre',
  path: '/knowledge-centre',
  group: 'knowledge',
  title: 'Knowledge Centre: PCOS and Facial Care Guides - Har’s Wellness',
  description: 'Plain-language guides from Har’s Wellness on PCOS, lifestyle and facial care, checked against named sources and reviewed by the clinic’s doctor.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Knowledge Centre', path: '/knowledge-centre' }],

  render(ctx) {
    const articles = ctx.pagesWhere((p) => p.type === 'article');
    // No empty categories: a topic appears only when it has a published guide.
    const topics = TOPICS.map((t) => ({ ...t, items: articles.filter((a) => a.topic === t.topic) })).filter((t) => t.items.length);

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Knowledge Centre',
  title: 'Knowledge Centre',
  lead: 'Clear, careful health information to help you understand your options and prepare questions for your consultation. Every guide lists its sources and is reviewed by the clinic’s doctor before it is published.',
  after: topics.length > 1 ? html`<nav class="topic-nav" aria-label="Guide topics">${topics.map((t) => html`<a href="#${t.id}">${t.title}</a>`)}</nav>` : '',
})}

${topics.map((t, i) => html`
<section class="section ${i % 2 ? '' : 'section--white'}" id="${t.id}" aria-labelledby="${t.id}-title">
  <div class="container">
    <div class="section-head"><p class="eyebrow">Topic</p><h2 id="${t.id}-title">${t.title}</h2><p class="lead">${t.lead}</p></div>
    ${readCards(t.items)}
  </div>
</section>`)}

<section class="section section--sand" id="editorial-policy" aria-labelledby="policy-title">
  <div class="container container--measure prose">
    <p class="eyebrow">Editorial policy</p>
    <h2 id="policy-title">How we write health information</h2>
    <ul>
      <li><strong>Questions from real life.</strong> Guides answer questions people ask at the clinic.</li>
      <li><strong>Named sources.</strong> We use current guidance from health bodies such as the World Health Organization and the NHS, and peer-reviewed research. Every guide lists and links its sources next to the statements they support.</li>
      <li><strong>Honest about evidence.</strong> Where research is limited or uncertain, we say so, and we never promise results.</li>
      <li><strong>Clinical review.</strong> The clinic’s doctor reviews every guide before it is published. The review date is shown at the top of each guide.</li>
      <li><strong>Writing tools.</strong> Drafts may be prepared with the help of writing tools. Every statement is checked against its source and reviewed before publication.</li>
      <li><strong>No advertising.</strong> Guides carry no adverts or sponsorship. Where we mention the clinic’s own services, we say so clearly.</li>
      <li><strong>Corrections.</strong> If you spot a mistake, call <a href="${business.phone.href}">${business.phone.display}</a> or message on WhatsApp. We will check it, correct it and update the date.</li>
    </ul>
    <p>Guides are general information, not a diagnosis or personal medical advice.</p>
  </div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Want advice for your situation?', text: 'Book a consultation to talk it through. Send a request and the clinic will call you back, or call or WhatsApp now.' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, {
        type: 'CollectionPage',
        nodes: articles.length ? [{
          '@type': 'ItemList',
          '@id': `${site.origin}/knowledge-centre#list`,
          itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.h1, url: `${site.origin}${a.path}` })),
        }] : [],
      }),
    };
  },
};
