import { html } from '../lib/html.mjs';
import { business } from '../site.config.mjs';
import { publishableTestimonials } from '../data/testimonials.mjs';
import { pageHero, ctaBand, notice, reviewNote } from '../lib/components.mjs';
import { pageGraph } from '../lib/schema.mjs';

export default {
  id: 'testimonials',
  path: '/testimonials',
  group: 'testimonials',
  title: 'Patient Stories - Har’s Wellness, Pallikaranai',
  description: 'What patients have shared about their visits to Har’s Wellness in Pallikaranai, Chennai. Published with permission; individual experiences vary.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Patient stories', path: '/testimonials' }],

  render(ctx) {
    const list = publishableTestimonials(ctx.mode === 'preview');
    if (ctx.mode === 'production' && list.length === 0) {
      throw new Error('No testimonial has recorded consent in src/data/testimonials.mjs. Keep "testimonials" pending in src/data/review.mjs until at least one patient has given written permission.');
    }

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Patient stories',
  title: 'Patient stories',
  lead: 'In their own words: what patients have shared about their visits. Every story is personal. Individual experiences vary, and no story is a promise of results.',
})}

<section class="section section--tight-top">
  <div class="container">
    ${reviewNote(ctx, html`these ${list.length} quotes come from the previous website. Their permission status is unknown and several describe health details or outcomes. Publish a quote only with the patient’s written permission for this exact text and name (initials are better), recorded in <code>src/data/testimonials.mjs</code>. Consider whether outcome statements (for example about periods or pain) should be published at all; take advice if unsure.`)}
    <div class="quote-grid">
      ${list.map((t) => html`
      <figure class="quote">
        ${t.consent !== 'confirmed' ? html`<p class="quote__flag">Permission not yet confirmed (preview only)</p>` : ''}
        <blockquote><p>${t.quote}</p></blockquote>
        <figcaption>${t.name}<span>${t.topic}</span></figcaption>
      </figure>`)}
    </div>
  </div>
</section>

<section class="section section--white" aria-labelledby="policy-title">
  <div class="container container--measure flow">
    <h2 id="policy-title">How we share patient stories</h2>
    ${notice(html`<p>We publish a story only with the patient’s written permission, in their own words. We never publish photographs, test reports or other health records, and we never offer rewards for reviews or ask only satisfied patients to leave one.</p>`, { iconName: 'shield' })}
    <p>Would you like to share your experience, or ask us to remove a story? Tell the clinic in person, call <a href="${business.phone.href}">${business.phone.display}</a> or send a WhatsApp message.</p>
  </div>
</section>

<section class="section">
  <div class="container">${ctaBand()}</div>
</section>`;

    return { body, jsonld: pageGraph(ctx, this) };
  },
};
