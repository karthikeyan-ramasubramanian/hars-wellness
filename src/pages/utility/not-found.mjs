import { html, a, isPublished } from '../../lib/html.mjs';
import { bookActions } from '../../lib/components.mjs';
import { graph, websiteNode } from '../../lib/schema.mjs';

const popular = [
  ['/services', 'Services'],
  ['/naturopathy', 'Naturopathy'],
  ['/pcos-lifestyle-support', 'Women’s wellness & PCOS support'],
  ['/manual-facial-lifting', 'Manual facial lifting'],
  ['/faq', 'Frequently asked questions'],
  ['/contact', 'Contact and directions'],
];

export default {
  id: 'not-found',
  path: '/404',
  output: '404.html',
  title: 'Page not found - Har’s Wellness',
  description: 'The page you were looking for could not be found. Find services, directions and contact details for Har’s Wellness, Pallikaranai.',
  robots: 'noindex',
  sitemap: false,
  group: 'utility',
  render() {
    const links = popular.filter(([p]) => isPublished(p));
    return {
      body: html`
<section class="section">
  <div class="container container--narrow notfound">
    <p class="eyebrow">Error 404</p>
    <h1>Sorry, we can’t find that page</h1>
    <p class="lead">Our website has recently been redesigned, so some old links no longer work. You can still reach the clinic directly.</p>
    ${bookActions()}
    ${links.length ? html`<nav aria-label="Popular pages"><ul class="topic-nav notfound__links">${links.map(([p, t]) => html`<li>${a(p, t)}</li>`)}</ul></nav>` : ''}
    <p>${a('/', 'Go to the home page')}</p>
  </div>
</section>`,
      jsonld: graph(websiteNode()),
    };
  },
};
