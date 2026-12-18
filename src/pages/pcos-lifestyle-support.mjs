import { html } from '../lib/html.mjs';
import { business } from '../site.config.mjs';
import { getFaqs } from '../data/faqs.mjs';
import { pageHero, sectionHead, visitBlock, ctaBand, notice, sourceList, cite, readCards } from '../lib/components.mjs';
import { glance, whoProvides, whereText, feesText, faqSection, limitList, textLink, serviceActions } from '../lib/page-kit.mjs';
import { sourceSet } from '../data/sources.mjs';
import { pageGraph, serviceNode } from '../lib/schema.mjs';

export default {
  id: 'pcos',
  path: '/pcos-lifestyle-support',
  group: 'service',
  clinical: true,
  // Analytics never receives a path or title that reveals a health condition.
  analyticsPath: '/service-b',
  analyticsTitle: 'Service page B - Har’s Wellness',
  title: 'PCOS Lifestyle Support in Pallikaranai, Chennai - Har’s Wellness',
  description: 'Personalised nutrition, yoga, activity, sleep and stress support for women with PCOS in Pallikaranai, Chennai, alongside your gynaecologist’s care.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Women’s wellness & PCOS', path: '/pcos-lifestyle-support' }],

  render(ctx) {
    const { list: sources, ref } = sourceSet(['who-pcos', 'pcos-guideline-2023'], cite);
    const faqs = getFaqs(['pcos-managed-naturally', 'irregular-periods-pcos', 'pcos-weight-loss', 'yoga-pcos', 'pcos-pregnancy', 'fertility-support', 'womens-wellness-where']);
    const guide = ctx.pagesWhere((p) => p.id === 'article-pcos-guide');

    const support = [
      ['Personalised nutrition guidance', html`Meals built around food you enjoy, your culture, your budget and your routine. No single type of diet has been shown to work better than another for PCOS,${ref('pcos-guideline-2023')} so the right plan is one you can keep to.`],
      ['Yoga and physical activity', 'A realistic plan to move more: walking, strength exercises, yoga or anything you enjoy and will keep doing.'],
      ['Weight management, if it matters to you', html`Weight goals are optional. PCOS affects women of every body size, and healthy eating and activity help even when they do not lead to weight loss.${ref('who-pcos')}`],
      ['Stress management and relaxation', 'Breathing practice, relaxation techniques and mindfulness to support emotional well-being.'],
      ['Sleep and daily routine', 'A consistent sleep schedule and a daily rhythm that fits your work and family life.'],
      ['Regular progress reviews', 'Follow-ups to track what matters to you (your cycle, energy, mood, skin or fitness) and adjust the plan. Medical tests stay with your doctor.'],
    ];

    const body = html`
${pageHero({
  trail: this.trail,
  eyebrow: 'Women’s wellness',
  title: 'PCOS lifestyle support in Pallikaranai, Chennai',
  lead: 'Personalised nutrition, yoga, physical activity and lifestyle guidance for women living with PCOS or irregular cycles, as support alongside appropriate medical care.',
  after: serviceActions('womens-wellness', 'Book a women’s wellness consultation'),
  aside: glance([
    ['Who you will see', whoProvides()],
    ['Works alongside', 'Your gynaecologist, endocrinologist or fertility specialist'],
    ['Where', whereText()],
    ['Fees', feesText()],
    ['How to book', html`Send a request, call or WhatsApp. ${business.visitNote}`],
  ]),
})}

<section class="section section--white" aria-labelledby="support-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'How we can help', title: 'Support built around your life', id: 'support-title', lead: 'PCOS is different for every woman, so the plan starts with your symptoms, your routine and the goals that matter to you.' })}
    <ul class="support-list">
      ${support.map(([t, d]) => html`<li><h3>${t}</h3><p>${d}</p></li>`)}
    </ul>
    <div class="section-gap">${notice(html`<p><strong>These services complement medical care.</strong> They do not replace prescribed PCOS treatment or fertility care, and you should keep taking any medicines your doctor has prescribed.</p>`, { iconName: 'shield', label: 'Alongside medical care' })}</div>
  </div>
</section>

<section class="section" aria-labelledby="why-title">
  <div class="container container--measure prose">
    <p class="eyebrow">Why lifestyle matters</p>
    <h2 id="why-title">What lifestyle changes can and cannot do</h2>
    <p>There is currently no cure for PCOS, but lifestyle changes, medicines and fertility treatments can reduce symptoms, improve fertility and protect long-term health.${ref('who-pcos')} Healthy eating and physical activity are important for all women with PCOS, even when they do not lead to weight loss.${ref('who-pcos')}</p>
    <p>For activity, the 2023 international PCOS guideline suggests adults aim for at least 150-300 minutes of moderate activity a week, or 75-150 minutes of vigorous activity, plus muscle-strengthening activity on two non-consecutive days.${ref('pcos-guideline-2023')} If that sounds like a lot, the plan starts from where you are today.</p>
    <p>Many women with PCOS experience weight stigma in healthcare.${ref('pcos-guideline-2023')} At Har’s Wellness your goals lead the plan, and weight is a focus only if you want it to be.</p>
    <p>Women with PCOS may also experience anxiety, low mood, eating difficulties or a negative body image.${ref('who-pcos')} If you are struggling, tell your doctor or the clinic. Support helps.</p>
    <p>${textLink('/knowledge-centre/pcos-guide', 'Read our guide to PCOS symptoms, diagnosis and lifestyle')}</p>
  </div>
</section>

<section class="section section--sand" aria-labelledby="evaluation-title">
  <div class="container grid grid--2 grid--start">
    <div class="flow">
      <p class="eyebrow">Start here</p>
      <h2 id="evaluation-title">Get a medical evaluation first</h2>
      <p>Irregular periods, acne, unwanted facial hair or difficulty conceiving can have several causes. Having one or more of these does not automatically mean you have PCOS. A doctor diagnoses it after checking for other causes.${ref('who-pcos')}</p>
      <p>If you have not been assessed, start with a gynaecologist. The clinic can support you alongside that care.</p>
      <p><strong>Planning a pregnancy?</strong> See a gynaecologist or fertility specialist for an individual assessment. Lifestyle support can sit alongside fertility care, but it cannot replace it.</p>
    </div>
    <div class="flow">
      <h3>What we will not promise</h3>
      ${limitList([
        'No promise of a cure or “reversal”: PCOS is a long-term condition that can be managed.',
        'No promise of regular periods or pregnancy by a set date.',
        'No advice to stop prescribed medicines: that decision belongs to the doctor who prescribed them.',
      ])}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="first-title">
  <div class="container">
    ${sectionHead({ eyebrow: 'Your first visit', title: 'Your first women’s wellness consultation', id: 'first-title' })}
    <ol class="steps">
      <li><h3>Share your story</h3><p>Your cycle pattern, symptoms, any diagnosis, medicines and recent reports or scans.</p></li>
      <li><h3>Your day</h3><p>Food, activity, sleep, stress, and how your work and family routine shape them.</p></li>
      <li><h3>Your goals</h3><p>What you would like to improve: energy, cycles, skin, mood, fitness or confidence.</p></li>
      <li><h3>A plan and reviews</h3><p>Practical nutrition, activity and relaxation steps, with follow-ups to adjust them.</p></li>
    </ol>
  </div>
</section>

${faqSection(faqs, { title: 'Questions about PCOS and women’s wellness' })}

${guide.length ? html`
<section class="section" aria-labelledby="guide-title">
  <div class="container">
    <div class="section-head"><p class="eyebrow">Knowledge Centre</p><h2 id="guide-title">Learn more about PCOS</h2></div>
    ${readCards(guide)}
  </div>
</section>` : ''}

<section class="section section--tight">
  <div class="container container--measure flow">${sourceList(sources)}</div>
</section>

<section class="section">
  <div class="container">${ctaBand({ title: 'Book a women’s wellness consultation', text: 'Send a request and the clinic will call you to agree a time. Your details are used only to reply to you.' })}</div>
</section>

<section class="section section--sage" aria-labelledby="visit-title">
  <div class="container">${visitBlock({ titleId: 'visit-title' })}</div>
</section>`;

    return {
      body,
      jsonld: pageGraph(ctx, this, {
        nodes: [serviceNode(this, {
          name: 'PCOS lifestyle support',
          serviceType: 'Lifestyle support for polycystic ovary syndrome',
          description: 'Personalised nutrition guidance, yoga and physical activity, stress and sleep support and regular progress reviews for women with PCOS, alongside medical care.',
        })],
      }),
    };
  },
};
