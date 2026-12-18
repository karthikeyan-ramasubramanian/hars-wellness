import { site, business, practitioner, maps } from '../site.config.mjs';
import { faqAnswerText } from './components.mjs';
import { visibleTrail } from './layout.mjs';
import { signOff } from './sign-off.mjs';

/**
 * JSON-LD (schema.org) builders. Everything here must match visible page content.
 * No ratings, reviews, prices, coordinates or claims that the page does not show.
 */
const abs = (path) => `${site.origin}${path}`;
const DAY = (d) => `https://schema.org/${d}`;

export const websiteNode = () => ({
  '@type': 'WebSite',
  '@id': abs('/#website'),
  url: abs('/'),
  name: site.name,
  alternateName: site.nameAscii,
  inLanguage: site.language,
  publisher: { '@id': business.id },
});

export const clinicNode = (ctx) => {
  const a = business.address;
  const node = {
    '@type': 'MedicalClinic',
    '@id': business.id,
    name: business.name,
    alternateName: [business.fullName, site.nameAscii],
    description: 'Naturopathy and aesthetic clinic in Pallikaranai, Chennai, offering naturopathy consultations, women’s wellness and PCOS lifestyle support, yoga, manual facial lifting and facial treatments.',
    url: abs('/'),
    telephone: business.phone.e164,
    email: business.email,
    logo: abs(ctx.asset('img/hars-wellness-logo-600.png')),
    image: [abs(ctx.asset('img/og-hars-wellness.jpg')), abs(ctx.asset('img/dr-thamaraiselvi-720.jpg'))],
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${a.streetAddress}, ${a.landmarkInline}, ${a.locality}`,
      addressLocality: a.city,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    openingHoursSpecification: business.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map(DAY),
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: business.areasServed.map((name) => ({ '@type': 'Place', name: `${name}, Chennai` })),
    sameAs: business.social.map((s) => s.href),
  };
  if (maps.isVerified) node.hasMap = business.maps.verifiedPlaceUrl;
  return node;
};

export const personNode = (ctx) => ({
  '@type': 'Person',
  '@id': practitioner.id,
  name: practitioner.name,
  honorificPrefix: 'Dr.',
  jobTitle: practitioner.jobTitle,
  url: abs(practitioner.path),
  image: abs(ctx.asset('img/dr-thamaraiselvi-720.jpg')),
  worksFor: { '@id': business.id },
  hasCredential: [
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: `BNYS (${practitioner.bnysFullForm})` },
    { '@type': 'EducationalOccupationalCredential', name: 'DCC' },
  ],
});

export const breadcrumbNode = (page) => {
  const trail = visibleTrail(page.trail);
  if (trail.length < 2) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': abs(`${page.path}#breadcrumb`),
    itemListElement: trail.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
};

export const serviceNode = (page, { name, serviceType, description }) => ({
  '@type': 'Service',
  '@id': abs(`${page.path}#service`),
  name,
  serviceType: serviceType || name,
  description,
  url: abs(page.path),
  provider: { '@id': business.id },
  areaServed: { '@type': 'City', name: 'Chennai' },
});

/** Medical pages only carry review data after the practitioner has signed them off. */
const reviewProps = (ctx, page) => {
  const s = signOff(ctx, page);
  if (!s.approved || !page.clinical) return {};
  return { lastReviewed: s.on, ...(s.byPractitioner ? { reviewedBy: { '@id': practitioner.id } } : {}) };
};

export const webPageNode = (ctx, page, { type = 'WebPage', extra = {} } = {}) => ({
  '@type': type,
  '@id': abs(`${page.path}#webpage`),
  url: abs(page.path),
  name: page.title,
  description: page.description,
  inLanguage: site.language,
  isPartOf: { '@id': abs('/#website') },
  about: { '@id': business.id },
  ...(visibleTrail(page.trail).length > 1 ? { breadcrumb: { '@id': abs(`${page.path}#breadcrumb`) } } : {}),
  ...reviewProps(ctx, page),
  ...extra,
});

export const faqMainEntity = (items) => items.map((f) => ({
  '@type': 'Question',
  name: f.q,
  acceptedAnswer: { '@type': 'Answer', text: faqAnswerText(f) },
}));

export const articleNode = (ctx, page) => {
  const s = signOff(ctx, page);
  return {
    '@type': 'Article',
    '@id': abs(`${page.path}#article`),
    headline: page.h1,
    description: page.description,
    inLanguage: site.language,
    mainEntityOfPage: { '@id': abs(`${page.path}#webpage`) },
    image: abs(ctx.asset('img/og-hars-wellness.jpg')),
    author: { '@id': business.id },
    publisher: { '@id': business.id },
    ...(s.approved ? {
      datePublished: s.on,
      dateModified: page.updated && page.updated > s.on ? page.updated : s.on,
      ...(s.byPractitioner ? { reviewedBy: { '@id': practitioner.id } } : {}),
    } : {}),
  };
};

/** Assemble a page graph. */
export const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes.flat().filter(Boolean) });

/** Standard graph for an ordinary page. */
export const pageGraph = (ctx, page, { type = 'WebPage', extra = {}, nodes = [] } = {}) => graph(
  websiteNode(),
  clinicNode(ctx),
  webPageNode(ctx, page, { type, extra }),
  breadcrumbNode(page),
  ...nodes,
);
