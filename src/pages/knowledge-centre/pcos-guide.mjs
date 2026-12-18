import { html } from '../../lib/html.mjs';
import { getFaqs } from '../../data/faqs.mjs';
import { faqList } from '../../lib/components.mjs';
import { articleBody, articleSources, textLink } from '../../lib/page-kit.mjs';
import { pageGraph, articleNode } from '../../lib/schema.mjs';

export default {
  id: 'article-pcos-guide',
  path: '/knowledge-centre/pcos-guide',
  type: 'article',
  group: 'article',
  order: 39,
  clinical: true,
  analyticsPath: '/guide-1',
  analyticsTitle: 'Guide 1 - Har’s Wellness',
  topic: 'Women’s health',
  h1: 'PCOS: symptoms, causes, lifestyle and when to see a doctor',
  cardTitle: 'PCOS explained: symptoms, diagnosis and lifestyle',
  summary: 'What polycystic ovary syndrome is, how it is diagnosed, what lifestyle changes can do, and what it means for pregnancy.',
  readingMinutes: 8,
  title: 'PCOS Guide: Symptoms, Diagnosis, Lifestyle & Pregnancy - Har’s Wellness',
  description: 'A clear guide to PCOS: common symptoms, causes, how it is diagnosed, lifestyle changes that help, pregnancy and long-term health. Sources cited.',
  updated: '2026-12-18',
  trail: [{ name: 'Home', path: '/' }, { name: 'Knowledge Centre', path: '/knowledge-centre' }, { name: 'PCOS guide', path: '/knowledge-centre/pcos-guide' }],

  render(ctx) {
    const { list: sources, ref } = articleSources(['who-pcos', 'pcos-guideline-2023', 'nhs-pmos', 'who-physical-activity']);

    const content = html`
<h2 id="what-is-pcos">What is PCOS?</h2>
<p>Polycystic ovary syndrome (PCOS) is a common hormonal and metabolic condition that affects women during their reproductive years. It can influence menstrual cycles, ovulation, skin and hair, and metabolism (how the body handles sugar and fat).</p>
<p>PCOS affects an estimated 10-13% of women of reproductive age, and the World Health Organization estimates that up to 70% of women with PCOS worldwide do not know they have it.${ref('who-pcos')}</p>
<p>You may also see a newer name, polyendocrine metabolic ovarian syndrome (PMOS), which the UK’s NHS now uses.${ref('nhs-pmos')} This guide uses PCOS, the name most people in India still know.</p>

<h2 id="symptoms">Common symptoms</h2>
<p>PCOS symptoms vary from woman to woman. Common ones include:${ref('who-pcos', 'nhs-pmos')}</p>
<ul>
  <li>irregular, unpredictable or missed periods, or periods that are heavy, long or painful;</li>
  <li>acne and oily skin;</li>
  <li>excess hair on the face or body;</li>
  <li>thinning hair or hair loss from the scalp;</li>
  <li>weight gain, or finding weight hard to manage;</li>
  <li>difficulty with ovulation or getting pregnant;</li>
  <li>feeling very tired, or thick, darker patches of skin on the neck or in the armpits.</li>
</ul>
<p>Having one or more of these does not automatically mean you have PCOS. Irregular periods, for example, have several possible causes, which is why a proper assessment matters.</p>

<h2 id="causes">What causes PCOS?</h2>
<p>The exact cause is not known.${ref('who-pcos')} Factors linked with PCOS include:</p>
<ul>
  <li><strong>Insulin resistance</strong>, when the body needs more insulin than usual to keep blood sugar steady.${ref('pcos-guideline-2023')}</li>
  <li><strong>Hormonal differences</strong>, including higher levels of androgens (sometimes called “male” hormones, which all women make in small amounts).</li>
  <li><strong>Family history</strong>: women with a family history of PCOS or type 2 diabetes are at higher risk.${ref('who-pcos')} The NHS also notes a higher risk in women of Asian background.${ref('nhs-pmos')}</li>
  <li><strong>Metabolic factors</strong>, such as how the body stores and uses energy.</li>
</ul>
<p>PCOS is not simply caused by eating unhealthy food or having excess body weight. It affects women of all body sizes.</p>

<h2 id="diagnosis">How PCOS is diagnosed</h2>
<p>A doctor diagnoses PCOS when at least two of the following are present, once other causes for the symptoms have been ruled out:${ref('who-pcos')}</p>
<ul>
  <li>signs of high androgen levels;</li>
  <li>irregular or absent periods;</li>
  <li>polycystic ovaries seen on an ultrasound scan.</li>
</ul>
<p>Some women with PCOS do not have polycystic ovaries on a scan.${ref('who-pcos')} For adults, the 2023 international guideline allows a blood test for anti-Müllerian hormone (AMH) to be used instead of an ultrasound to assess the ovaries, but AMH should not be used as a single test to diagnose PCOS.${ref('pcos-guideline-2023')}</p>
<p>If you have symptoms, start with a gynaecologist. They can arrange the right tests and rule out other conditions with similar signs.</p>

<h2 id="lifestyle">Can lifestyle changes help?</h2>
<p>Yes. Healthy eating and physical activity are important for all women with PCOS, even when they do not lead to weight loss.${ref('who-pcos')} They support metabolic health and general well-being, and they work alongside medical treatment where that is needed.</p>
<h3>Balanced eating</h3>
<p>No one type of diet has been shown to work better than another for PCOS,${ref('pcos-guideline-2023')} so the best plan is one you can keep to. Build meals around vegetables, fruit, whole grains, pulses, protein-rich foods, nuts and healthy fats, adjusted to your needs, culture and budget.</p>
<h3>Regular physical activity</h3>
<p>Walking, strength exercises, yoga and other activities you enjoy all count. The 2023 guideline suggests adults aim for at least 150-300 minutes of moderate activity, or 75-150 minutes of vigorous activity, each week, plus muscle-strengthening activity on two non-consecutive days.${ref('pcos-guideline-2023')} If that feels a long way off, start small: any amount of physical activity is better than none.${ref('who-physical-activity')}</p>
<h3>Sleep</h3>
<p>Keep a consistent sleep schedule and aim for enough sleep for you.</p>
<h3>Stress</h3>
<p>Breathing exercises, relaxation techniques and mindfulness may support emotional well-being.</p>
<h3>Regular check-ups</h3>
<p>See a qualified doctor regularly to keep an eye on your periods, blood sugar, blood pressure, cholesterol and any other concerns, as they advise.</p>
<h3>A note about weight</h3>
<p>Many women with PCOS experience weight stigma in healthcare and elsewhere.${ref('pcos-guideline-2023')} Weight loss is not necessary for every woman with PCOS. Health goals should be personal and about how you feel, your cycle, your energy and your long-term health.</p>

<h2 id="pregnancy">PCOS and pregnancy</h2>
<p>Many women with PCOS can become pregnant. Some need help with ovulation or fertility treatment. Treatments include lifestyle changes, medicines or surgery to help ovulation, and IVF.${ref('who-pcos')}</p>
<p>Women with PCOS have a higher risk of some complications in pregnancy, so extra monitoring is advised.${ref('who-pcos')} If you are planning a pregnancy, see a gynaecologist or fertility specialist for an individual assessment. Lifestyle support can sit alongside fertility care, but it cannot replace it.</p>

<h2 id="long-term-health">Long-term health</h2>
<p>PCOS is linked with a higher risk of type 2 diabetes, high blood pressure, high cholesterol, heart disease, sleep apnoea, and changes in the lining of the womb, including endometrial cancer.${ref('who-pcos')} Regular check-ups help to find and treat problems early.</p>

<h2 id="wellbeing">Emotional well-being</h2>
<p>Women with PCOS may experience anxiety, depression, eating disorders or a negative body image.${ref('who-pcos')} The 2023 guideline recommends that doctors screen all adults and adolescents with PCOS for depression.${ref('pcos-guideline-2023')} If you are struggling, tell your doctor. You deserve support for how you feel, not only for your symptoms.</p>

<h2 id="when-to-see-a-doctor">When to see a doctor</h2>
<ul>
  <li>Your periods are irregular, very heavy, or have stopped and you are not pregnant.</li>
  <li>Unwanted hair growth, acne or hair loss is worrying you.</li>
  <li>You have been trying to get pregnant without success.</li>
  <li>You feel low or anxious most days.</li>
</ul>

<h2 id="questions">Questions people ask</h2>
${faqList(getFaqs(['pcos-managed-naturally', 'irregular-periods-pcos', 'pcos-weight-loss', 'yoga-pcos']))}
<p>${textLink('/faq#womens-wellness', 'More questions about women’s wellness')}</p>`;

    const body = articleBody(ctx, this, {
      lead: 'Polycystic ovary syndrome is common, and it looks different in every woman. This guide explains the signs, how it is diagnosed, what lifestyle changes can do and what PCOS means for pregnancy, so you can have a better-informed conversation with your doctor.',
      keyPoints: [
        html`PCOS affects an estimated 10-13% of women of reproductive age, and many do not know they have it.${ref('who-pcos')}`,
        'Symptoms vary: irregular periods, acne, extra facial or body hair, hair thinning and difficulty getting pregnant are common.',
        html`There is no cure, but lifestyle changes, medicines and fertility treatments can reduce symptoms and protect long-term health.${ref('who-pcos')}`,
        html`Healthy eating and activity help even when they do not lead to weight loss.${ref('who-pcos')}`,
        'Many women with PCOS can become pregnant; some need help with ovulation.',
      ],
      toc: [['what-is-pcos', 'What is PCOS?'], ['symptoms', 'Common symptoms'], ['causes', 'What causes PCOS?'], ['diagnosis', 'How PCOS is diagnosed'], ['lifestyle', 'Can lifestyle changes help?'], ['pregnancy', 'PCOS and pregnancy'], ['long-term-health', 'Long-term health'], ['wellbeing', 'Emotional well-being'], ['when-to-see-a-doctor', 'When to see a doctor']],
      content,
      sources,
      related: ['article-facial-lifting-guide'],
      callout: {
        title: 'How Har’s Wellness can help',
        text: 'Women’s wellness support in Pallikaranai: personalised nutrition guidance, yoga and activity, sleep and stress support and regular follow-up, alongside your gynaecologist’s care.',
        path: '/pcos-lifestyle-support',
        linkText: 'PCOS lifestyle support',
        topic: 'womens-wellness',
      },
    });

    return { body, jsonld: pageGraph(ctx, this, { nodes: [articleNode(ctx, this)] }) };
  },
};
