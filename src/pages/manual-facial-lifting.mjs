import { html } from '../lib/html.mjs';
import { business } from '../site.config.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, reviewNote, notice, sourceList, cite, readCards } from '../lib/components.mjs';
import { glance, whereText, faqSection, checkList, limitList, textLink, serviceActions } from '../lib/page-kit.mjs';
import { sourceSet } from '../data/sources.mjs';
import { pageGraph, serviceNode } from '../lib/schema.mjs';

export default {
  id: 'facial-lifting',
  path: '/manual-facial-lifting',
  group: 'service',
  clinical: true,
  title: 'Manual Facial Lifting & Face Sculpting in Pallikaranai - Har’s Wellness',
  description: 'Hands-on manual facial lifting and face sculpting massage in Pallikaranai, Chennai: what a session involves, realistic results, safety and how to book.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Manual facial lifting', path: '/manual-facial-lifting' }],

  render(ctx) {
    const { list: sources, ref } = sourceSet(['hatayama-2008', 'medlineplus-facial-swelling'], cite);
    const faqs = getFaqs(['facial-lifting-work', 'facial-sessions', 'facial-painful', 'facial-vs-botox', 'massage-puffiness', 'cupping-vs-lifting', 'face-sculpting-safe', 'best-face-sculpting', 'facial-where']);
    const guides = ctx.pagesWhere((p) => ['article-facial-lifting-guide', 'article-lifting-vs-cupping', 'article-double-chin', 'article-after-30'].includes(p.id));

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Facial care',
  title: 'Manual facial lifting and face sculpting massage in Pallikaranai',
  lead: 'A gentle, hands-on facial massage that uses specific strokes and pressure to help your face and jaw relax, and leaves skin looking refreshed. Non-invasive, with realistic and temporary results.',
  after: serviceActions('facial-lifting', 'Book a facial consultation'),
  aside: glance([
    ['Treatment', 'Hands-on facial massage, with no needles, injections or surgery'],
    ['Where', whereText()],
    ['Session length and fees', 'Ask the clinic, as it depends on the treatment you choose'],
    ['How to book', html`Send a request, call or WhatsApp. ${business.visitNote}`],
  ]),
})}

<section class="section section--white" aria-labelledby="what-title">
  <div class="container container--measure prose">
    <p class="eyebrow">The treatment</p>
    <h2 id="what-title">What is manual facial lifting?</h2>
    <p>Manual facial lifting, also called face sculpting massage, is a hands-on facial massage technique. It uses specific movements and gentle pressure on the muscles and tissues of the face.</p>
    <p>Unlike invasive cosmetic procedures, it relies only on massage. The aim is to relax facial tension, make temporary puffiness less noticeable and leave you looking and feeling refreshed.</p>
    ${reviewNote(ctx, 'confirm who performs facial treatments (the doctor or trained staff, and their training), the usual session length, and which oils or creams are used so allergy questions can be answered.')}
  </div>
</section>

<section class="section" id="session" aria-labelledby="session-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Step by step', title: 'What a session involves', id: 'session-title' })}
    <ol class="steps">
      <li><h3>A few questions</h3><p>About your skin, the products you use, allergies, medicines and any recent facial treatments.</p></li>
      <li><h3>Cleanse</h3><p>Your skin is cleansed and a little oil or cream is applied so the hands glide easily.</p></li>
      <li><h3>Massage</h3><p>Slow strokes and gentle pressure along the jaw, cheeks, around the eyes, forehead and neck. Ask for lighter pressure at any time.</p></li>
      <li><h3>Afterwards</h3><p>Skin may look slightly pink for a short while. Most people carry on with their day straight away.</p></li>
    </ol>
  </div>
</section>

<section class="section section--white" id="expectations" aria-labelledby="expect-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Realistic expectations', title: 'What it may help with, and what it cannot do', id: 'expect-title', lead: 'Results vary with your skin, age and how regularly you have treatment. Any visible effect is temporary.' })}
    <div class="grid grid--2 grid--start">
      <div class="flow">
        <h3>It may help you</h3>
        ${checkList([
          html`Feel relaxed: in one small study, a single facial massage was followed by lower anxiety and better mood in healthy women${ref('hatayama-2008')}`,
          'Make temporary puffiness less noticeable for a while',
          'Leave skin looking refreshed, with a temporary glow',
          'Feel less tension in your face and jaw, and look a little more defined for a short time (this is how many clients describe it, but it has not been measured in studies)',
        ])}
      </div>
      <div class="flow">
        <h3>It cannot</h3>
        ${limitList([
          'Lift sagging skin permanently: massage cannot do that',
          html`Remove fat, including under the chin ${textLink('/knowledge-centre/face-sculpting-double-chin', 'Why not')}`,
          'Match the results of Botox, fillers, threads or surgery: they are not interchangeable',
          'Promise a particular result: no honest practitioner can',
        ])}
      </div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="compare-title">
  <div class="container container--measure flow">
    <p class="eyebrow">Compared</p>
    <h2 id="compare-title">Manual facial lifting vs a regular facial</h2>
    <section class="table-wrap" tabindex="0" aria-labelledby="compare-caption">
      <table class="compare">
        <caption id="compare-caption">How the two treatments differ</caption>
        <thead><tr><th scope="col">Compared on</th><th scope="col">Manual facial lifting</th><th scope="col">Regular facial</th></tr></thead>
        <tbody>
          <tr><th scope="row">Main focus</th><td>Massage movements, facial muscle relaxation and face sculpting techniques</td><td>Cleansing, exfoliation, hydration and nourishing the skin</td></tr>
          <tr><th scope="row">What is used</th><td>The therapist’s hands, with a little oil or cream</td><td>Cleansers, scrubs, masks and serums, sometimes with a device</td></tr>
          <tr><th scope="row">How it feels</th><td>Slow, firm-but-gentle strokes</td><td>Mostly light touch, with product changes</td></tr>
          <tr><th scope="row">Can you combine them?</th><td colspan="2">Yes. Both can be part of a personalised skin-care routine, depending on your needs.</td></tr>
        </tbody>
      </table>
    </section>
  </div>
</section>

<section class="section section--white" aria-labelledby="suit-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">Suitability</p>
      <h2 id="suit-title">Who it may suit</h2>
      <p>Manual facial massage may suit adults who:</p>
      ${checkList([
        'Notice facial puffiness, for example in the morning',
        'Hold tension in the jaw or face',
        'Want to look and feel refreshed and relaxed',
        'Prefer non-invasive facial treatments',
        'Would like natural facial massage as part of their skin-care routine',
      ])}
    </div>
    <div class="flow" id="safety">
      <p class="eyebrow">Safety</p>
      <h2>Check with the clinic first if you have</h2>
      <ul class="plain-list">
        <li>An active skin infection, such as a cold sore</li>
        <li>Inflamed acne, rosacea, eczema or another skin condition</li>
        <li>Had a recent facial procedure (fillers, Botox, threads, a peel, laser or surgery)</li>
        <li>A bleeding disorder, or take blood-thinning medicine</li>
        <li>Sunburn or broken skin on the face</li>
      </ul>
      ${notice(html`<p><strong>Facial swelling that you cannot explain</strong>, especially if it is sudden, painful, getting worse or comes with fever or redness, should be checked by a doctor, not massaged. Get emergency help for swelling with any difficulty breathing.${ref('medlineplus-facial-swelling')}</p>`, { tone: 'warm', iconName: 'alert', label: 'Swelling that needs a doctor' })}
      <p>The treatment should never hurt. Excessive pressure should be avoided, so tell the therapist straight away if anything is uncomfortable.</p>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="facial-services-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Facial care at Har’s Wellness', title: 'Other facial treatments', id: 'facial-services-title', lead: 'Facial care focuses on non-invasive techniques chosen for your skin.' })}
    <ul class="tag-list tag-list--links">
      <li>Manual facial lifting</li>
      <li>Face sculpting massage</li>
      <li>${textLink('/aesthetic#facial-cupping', 'Facial cupping')}</li>
      <li>${textLink('/aesthetic#hydra-facial', 'Hydra facial')}</li>
      <li>${textLink('/aesthetic#skin-hydration', 'Skin hydration treatments')}</li>
      <li>${textLink('/aesthetic', 'Personalised facial care')}</li>
    </ul>
  </div>
</section>

${faqSection(faqs, { title: 'Facial lifting questions' })}

${guides.length ? html`
<section class="section" aria-labelledby="guides-title">
  <div class="container">
    <div class="section-head"><p class="eyebrow">Knowledge Centre</p><h2 id="guides-title">Honest guides to facial care</h2></div>
    ${readCards(guides.slice(0, 3))}
  </div>
</section>` : ''}

<section class="section section--tight">
  <div class="container container--measure">${sourceList(sources)}</div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Book your facial consultation', text: 'Send a request and the clinic will call you back to discuss timings and fees. Prefer to talk now? Call or message on WhatsApp.' })}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, {
        nodes: [serviceNode(this, {
          name: 'Manual facial lifting and face sculpting massage',
          serviceType: 'Facial massage',
          description: 'Hands-on, non-invasive facial massage using specific strokes and gentle pressure, aimed at relaxation and a refreshed look. Results are temporary.',
        })],
      }),
    };
  },
};
