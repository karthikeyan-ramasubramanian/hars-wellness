import { html } from '../lib/html.mjs';
import { business } from '../site.config.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, reviewNote, sourceList, cite } from '../lib/components.mjs';
import { glance, whereText, feesText, faqSection, textLink, serviceActions } from '../lib/page-kit.mjs';
import { sourceSet } from '../data/sources.mjs';
import { pageGraph, serviceNode } from '../lib/schema.mjs';

export default {
  id: 'aesthetic',
  path: '/aesthetic',
  group: 'service',
  clinical: true,
  title: 'Aesthetic & Skin Care in Pallikaranai, Chennai - Har’s Wellness',
  description: 'Hydra facial, skin hydration, chemical peels, facial cupping and manual facial lifting in Pallikaranai, Chennai: what each involves, aftercare and booking.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Aesthetic care', path: '/aesthetic' }],

  render(ctx) {
    const { list: sources, ref } = sourceSet(['aad-chemical-peels', 'nccih-cupping'], cite);
    const faqs = getFaqs(['facial-treatments-offered', 'best-face-sculpting', 'cupping-vs-lifting', 'face-sculpting-safe', 'facial-vs-botox']);

    const treatments = [
      {
        id: 'hydra-facial',
        name: 'Hydra facial',
        kind: 'Cleanse and hydrate',
        what: 'A machine-assisted facial that cleanses, exfoliates and hydrates the skin using gentle suction and serums.',
        expect: 'Usually comfortable, with a cool or tingling feeling. Skin may look pink for a few hours.',
        after: 'Use a gentle cleanser and moisturiser, and wear sunscreen.',
        check: 'you have inflamed acne, a skin infection or rosacea, or have had a recent peel, laser or injectable treatment.',
        review: 'confirm the device used (a HydraFacial-brand system or a generic hydra-dermabrasion device) and keep the generic name unless it is the branded system.',
      },
      {
        id: 'skin-hydration',
        name: 'Skin hydration treatments',
        kind: 'Moisture',
        what: 'Facials focused on restoring moisture to dry or dehydrated skin, using serums, masks and massage.',
        expect: 'Relaxing, with no recovery time usually needed.',
        after: 'Keep up a simple routine of gentle cleansing, moisturiser and sunscreen.',
        check: 'you have allergies to skin-care ingredients or very sensitive skin.',
        review: 'confirm what this treatment includes and which products are used.',
      },
      {
        id: 'chemical-peel',
        name: 'Chemical peel',
        kind: 'Resurface',
        what: 'A solution applied to the skin to remove its outer layers, used for concerns such as uneven tone or texture.',
        expect: html`Light (“refreshing”) peels usually heal in 1-7 days; medium and deep peels take longer, about 7-14 and 14-21 days.${ref('aad-chemical-peels')} Some people follow a skin-care plan for 2-4 weeks before a peel.${ref('aad-chemical-peels')}`,
        after: html`Protect your skin from the sun while it heals, then apply sunscreen every day.${ref('aad-chemical-peels')}`,
        check: html`you have brown or darker skin (ask about the practitioner’s experience with peels on darker skin tones${ref('aad-chemical-peels')}) or an active skin infection or cold sores, use prescription skin or acne treatments, or are pregnant or breastfeeding.`,
        review: 'confirm which peel types and strengths are offered, who performs them, and how skin is prepared and tested beforehand.',
      },
      {
        id: 'facial-cupping',
        name: 'Facial cupping',
        kind: 'Suction',
        what: 'Small cups create light suction and are glided over oiled skin, usually without being left in one place.',
        expect: html`A gentle pulling sensation and some temporary redness. Research on cupping in general is mostly of low quality.${ref('nccih-cupping')}`,
        after: 'Avoid heavy make-up and strong active products for the rest of the day.',
        check: html`you have active acne, broken or irritated skin, rosacea, eczema or psoriasis (cupping may worsen eczema or psoriasis${ref('nccih-cupping')}), bruise easily or take blood thinners.`,
        link: { path: '/knowledge-centre/facial-lifting-vs-facial-cupping', text: 'Facial cupping or manual lifting?' },
      },
      {
        id: 'facial-lifting',
        name: 'Manual facial lifting and face sculpting',
        kind: 'Hands-on',
        what: 'A hands-on facial massage aimed at relaxation, leaving skin looking refreshed.',
        expect: 'Slow, gentle strokes. Any visible effect is temporary.',
        after: 'Most people carry on with their day straight away.',
        check: 'you have a skin infection, inflamed acne or a recent facial procedure.',
        link: { path: '/manual-facial-lifting', text: 'About manual facial lifting' },
      },
      {
        id: 'wart-removal',
        name: 'Wart removal',
        kind: 'Procedure',
        what: 'Warts are common skin growths caused by a virus. Removal options depend on the type and place of the wart.',
        expect: 'Ask which method is used, whether more than one visit may be needed, and what aftercare is required.',
        after: 'Follow the aftercare advice and keep the area clean while it heals.',
        check: 'the growth bleeds, changes, grows quickly or hurts; it is on your face or genitals; or you have diabetes or a weakened immune system. See a doctor or dermatologist first.',
        review: 'confirm wart removal is still offered, the method used and who performs it. It should be done only by an appropriately qualified practitioner; otherwise remove this card.',
      },
    ];

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Aesthetic care',
  title: 'Aesthetic and skin care in Pallikaranai, Chennai',
  lead: 'Facial treatments chosen for your skin, from a Hydra facial or hydration treatment to chemical peels, facial cupping and manual facial lifting. Every treatment starts with a few questions, so you know what to expect before you decide.',
  after: serviceActions('skin', 'Book a skin consultation'),
  aside: glance([
    ['Where', whereText()],
    ['Hours', html`${business.hoursSummary}. ${business.closedSummary}.`],
    ['Fees', feesText()],
    ['Before you book', 'Mention skin conditions, allergies, recent procedures and any medicines you use, including acne treatments.'],
  ]),
})}

<section class="section section--white" aria-labelledby="treatments-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Treatments', title: 'Facial and skin treatments', id: 'treatments-title', lead: 'What each treatment involves, how your skin may feel afterwards, and when to check first.' })}
    <div class="therapy-list">
      ${treatments.map((t) => html`
      <article class="therapy" id="${t.id}" aria-labelledby="${t.id}-title">
        <p class="pill">${t.kind}</p>
        <h3 id="${t.id}-title">${t.name}</h3>
        <dl>
          <div><dt>What it is</dt><dd>${t.what}</dd></div>
          <div><dt>What to expect</dt><dd>${t.expect}</dd></div>
          <div><dt>Aftercare</dt><dd>${t.after}</dd></div>
          <div><dt>Check first if</dt><dd>${t.check}</dd></div>
        </dl>
        ${t.link ? html`<p>${textLink(t.link.path, t.link.text)}</p>` : ''}
        ${t.review ? reviewNote(ctx, t.review) : ''}
      </article>`)}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="choose-title">
  <div class="container container--measure prose">
    <p class="eyebrow">Choosing a treatment</p>
    <h2 id="choose-title">Questions worth asking before any skin treatment</h2>
    <ul>
      <li>What will this treatment do for my skin, and how long will the effect last?</li>
      <li>How many sessions do people usually have, and what does each one cost?</li>
      <li>What are the possible side effects, and how long is recovery?</li>
      <li>Who will do the treatment, and what training do they have?</li>
      <li>Is it suitable with my skin type, my medicines and any recent procedures?</li>
    </ul>
    <p>Not sure what you need? Start with a short consultation and decide afterwards.</p>
  </div>
</section>

${faqSection(faqs, { title: 'Skin and facial care questions' })}

<section class="section section--tight">
  <div class="container container--measure">${sourceList(sources)}</div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Book a skin consultation', text: 'Send a request and the clinic will call you back to discuss your skin, timings and fees.' })}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, {
        nodes: [serviceNode(this, {
          name: 'Aesthetic and skin care treatments',
          serviceType: 'Facial and skin treatments',
          description: 'Hydra facial, skin hydration treatments, chemical peels, facial cupping, manual facial lifting and personalised facial care in Pallikaranai, Chennai.',
        })],
      }),
    };
  },
};
