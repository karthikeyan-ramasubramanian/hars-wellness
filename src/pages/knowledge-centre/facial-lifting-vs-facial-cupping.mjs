import { html } from '../../lib/html.mjs';
import { articleBody, articleSources, textLink } from '../../lib/page-kit.mjs';
import { pageGraph, articleNode } from '../../lib/schema.mjs';

export default {
  id: 'article-lifting-vs-cupping',
  path: '/knowledge-centre/facial-lifting-vs-facial-cupping',
  type: 'article',
  group: 'article',
  order: 41,
  clinical: true,
  analyticsPath: '/guide-3',
  analyticsTitle: 'Guide 3 - Har’s Wellness',
  topic: 'Facial care',
  h1: 'Manual facial lifting vs facial cupping: which is better for you?',
  cardTitle: 'Facial lifting or facial cupping?',
  summary: 'Two gentle facial treatments that feel and work differently. How they compare, what the evidence says and how to choose.',
  readingMinutes: 6,
  title: 'Manual Facial Lifting vs Facial Cupping: How They Differ - Har’s Wellness',
  description: 'Manual facial lifting or facial cupping? How the two treatments work, how they feel, side effects, what the evidence says and how to choose for your skin.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Knowledge Centre', path: '/knowledge-centre' }, { name: 'Facial lifting vs facial cupping', path: '/knowledge-centre/facial-lifting-vs-facial-cupping' }],

  render(ctx) {
    const { list: sources, ref } = articleSources(['nccih-cupping', 'hatayama-2008']);

    const content = html`
<h2 id="at-a-glance">The two treatments at a glance</h2>
<section class="table-wrap" tabindex="0" aria-labelledby="glance-caption">
  <table class="compare">
    <caption id="glance-caption">Manual facial lifting and facial cupping compared</caption>
    <thead><tr><th scope="col">Compared on</th><th scope="col">Manual facial lifting</th><th scope="col">Facial cupping</th></tr></thead>
    <tbody>
      <tr><th scope="row">How it works</th><td>The hands use specific strokes and gentle pressure on facial muscles and tissues</td><td>Small cups create light suction and are glided over oiled skin</td></tr>
      <tr><th scope="row">What it feels like</th><td>Slow, firm-but-gentle massage</td><td>A pulling or lifting sensation under the cup</td></tr>
      <tr><th scope="row">Afterwards</th><td>Skin may look slightly pink briefly</td><td>Temporary redness; marks are possible if a cup stays in one place</td></tr>
      <tr><th scope="row">Check first if you have</th><td>A skin infection, inflamed acne or a recent facial procedure</td><td>The same, plus eczema, psoriasis, easy bruising or blood thinners</td></tr>
      <tr><th scope="row">Research</th><td>Very little; one small study found facial massage was relaxing${ref('hatayama-2008')}</td><td>Cupping research is mostly low quality, and facial cupping has hardly been studied${ref('nccih-cupping')}</td></tr>
    </tbody>
  </table>
</section>

<h2 id="lifting">How manual facial lifting works</h2>
<p>Manual facial lifting is a hands-on massage. The practitioner works along the jaw, cheeks, around the eyes, forehead and neck with slow strokes and gentle pressure. People usually choose it to relax facial tension and for a refreshed look. In one small study, women who had a 45-minute facial massage reported less anxiety and better mood afterwards; the study did not measure any lifting effect.${ref('hatayama-2008')}</p>

<h2 id="cupping">How facial cupping works</h2>
<p>Facial cupping uses small cups (usually soft silicone or glass) that are squeezed or pumped to create suction, then glided over skin prepared with oil. The cups normally keep moving, which is different from body cupping, where cups are often left in place. Cupping on the body leaves temporary round marks on the skin.${ref('nccih-cupping')}</p>

<h2 id="evidence">What the evidence says</h2>
<p>The US National Center for Complementary and Integrative Health says that most research on cupping is of low quality, and that there is not enough high-quality research to draw conclusions for most uses.${ref('nccih-cupping')} Its review covers cupping in general; facial cupping in particular has hardly been studied.</p>
<p>Evidence on facial massage is also limited. Neither treatment has good evidence of a lasting lift, so it is fair to treat both as relaxing skin-care experiences with temporary effects.</p>

<h2 id="side-effects">Possible side effects</h2>
<ul>
  <li><strong>Facial cupping</strong> can cause temporary redness or marks. Reported side effects of cupping in general include skin discolouration that persists, scars, burns and infections, and cupping may worsen eczema or psoriasis.${ref('nccih-cupping')} Gentle facial cupping with moving cups is designed to avoid marks, but tell the practitioner if you bruise easily.</li>
  <li><strong>Manual facial lifting</strong> may leave skin slightly pink, and pressure that is too firm can feel sore. It should never hurt.</li>
</ul>

<h2 id="choosing">Which should you choose?</h2>
<p>Neither is better for everyone. It depends on what you enjoy, your skin and your plans:</p>
<ul>
  <li><strong>You prefer the feel of hands</strong>, or have an event coming up and want no risk of marks: manual facial lifting may suit you better.</li>
  <li><strong>You enjoy the lifting sensation of suction</strong> and have no event soon: facial cupping may appeal.</li>
  <li><strong>You have active acne, broken or irritated skin, or a skin condition flare</strong>: neither is a good idea for now, so see a doctor or dermatologist about your skin first.</li>
</ul>
<p>Some people combine the two in one routine. Ask the practitioner what they recommend for your skin, and why.</p>
<p>${textLink('/knowledge-centre/manual-facial-lifting-guide', 'Read the full guide to manual facial lifting')}</p>`;

    const body = articleBody(ctx, this, {
      lead: 'Both are gentle, non-invasive facial treatments, but they work differently and feel different. Neither one is better for everyone. Here is how they compare, and how to choose for your skin.',
      keyPoints: [
        'Manual facial lifting uses the hands; facial cupping uses small cups that create light suction as they glide over oiled skin.',
        'Both aim at relaxation and a refreshed look. Any visible effect is temporary.',
        'Cupping can leave temporary redness or marks and is not suitable over active acne or broken skin.',
        html`Research on cupping is mostly low quality, and facial cupping has hardly been studied.${ref('nccih-cupping')}`,
      ],
      toc: [['at-a-glance', 'At a glance'], ['lifting', 'How manual facial lifting works'], ['cupping', 'How facial cupping works'], ['evidence', 'What the evidence says'], ['side-effects', 'Possible side effects'], ['choosing', 'Which should you choose?']],
      content,
      sources,
      related: ['article-facial-lifting-guide', 'article-double-chin', 'article-after-30'],
      callout: {
        title: 'Facial care at Har’s Wellness',
        text: 'The clinic offers both manual facial lifting and facial cupping in Pallikaranai. A few questions about your skin come first, so you can choose with confidence.',
        path: '/manual-facial-lifting',
        linkText: 'Manual facial lifting',
        topic: 'facial-lifting',
      },
    });

    return { body, jsonld: pageGraph(ctx, this, { nodes: [articleNode(ctx, this)] }) };
  },
};
