/**
 * Single source of truth for business facts and site-wide settings.
 *
 * Every page, the header/footer, the contact page and all JSON-LD read from this file,
 * so name, address, phone and hours (NAP) can never drift between pages again.
 *
 * Fields marked `confirm:` must be checked against owner-approved records before release
 * (see docs/DEPLOYMENT_CHECKLIST.md → "Owner confirmations").
 */

export const site = {
  origin: 'https://harswellness.in',
  language: 'en-IN',
  locale: 'en_IN',
  name: 'Har’s Wellness',
  nameAscii: "Har's Wellness",
  descriptor: 'Naturopathy & Aesthetic Clinic',
  tagline: 'Natural care. Healthy skin. Holistic wellness.', // from client copy
  themeColor: '#FAF7F0',
  copyrightStartYear: 2025, // first commit Oct 2025; confirm: year the clinic website launched
};

export const business = {
  id: `${site.origin}/#clinic`,
  name: 'Har’s Wellness',
  fullName: 'Har’s Wellness - Naturopathy & Aesthetic Clinic',
  phone: {
    display: '+91\u00a084383\u00a059528', // non-breaking spaces: the number never wraps across lines
    e164: '+918438359528',
    href: 'tel:+918438359528',
  },
  whatsapp: {
    // Generic greeting only; never prefill health details.
    href: 'https://wa.me/918438359528?text=' + encodeURIComponent('Hello Har’s Wellness, I would like some information, please.'),
    display: '+91 84383 59528',
  },
  email: 'harswellness@gmail.com', // shown on the existing site; confirm: preferred public e-mail
  address: {
    streetAddress: '214, Velachery-Tambaram Main Road',
    landmark: 'Above FB Cakes',
    landmarkInline: 'above FB Cakes',
    locality: 'Pallikaranai',
    city: 'Chennai',
    region: 'Tamil Nadu',
    postalCode: '600100',
    country: 'IN',
    countryName: 'India',
  },
  // confirm: listed hours, public holidays and walk-in policy.
  hours: [{ days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '20:00' }],
  hoursSummary: 'Monday to Saturday, 9 am - 8 pm',
  hoursShort: 'Mon-Sat 9 am-8 pm',
  closedSummary: 'Sunday closed',
  timezone: 'Asia/Kolkata',
  visitNote: 'Please call before visiting.',
  maps: {
    // confirm: replace with the verified Google Business Profile place link (share link of the actual entrance pin).
    verifiedPlaceUrl: null,
    query: 'Har’s Wellness, 214 Velachery-Tambaram Main Road, above FB Cakes, Pallikaranai, Chennai 600100',
  },
  social: [
    { label: 'Instagram', handle: '@hars_wellness', href: 'https://www.instagram.com/hars_wellness/' },
    { label: 'YouTube', handle: '@harswellness', href: 'https://www.youtube.com/@harswellness' },
  ],
  areasServed: ['Pallikaranai', 'Medavakkam', 'Velachery', 'Narayanapuram', 'Kovilambakkam', 'Keelkattalai', 'Madipakkam', 'Perumbakkam', 'Thoraipakkam', 'Sholinganallur'],
};

export const practitioner = {
  id: `${site.origin}/dr-thamaraiselvi#person`,
  name: 'Dr. Thamaraiselvi P',
  shortName: 'Dr. Thamaraiselvi',
  givenName: 'Thamaraiselvi',
  // confirm: spelling, qualification wording, registration details and scope of practice.
  qualifications: ['BNYS', 'DCC'],
  qualificationsDisplay: 'BNYS, DCC',
  bnysFullForm: 'Bachelor of Naturopathy and Yogic Sciences',
  jobTitle: 'Naturopathy doctor',
  path: '/dr-thamaraiselvi',
};

/** Maps link helpers. Never approximate coordinates; use the verified place link when the owner supplies it. */
export const maps = {
  directionsHref: business.maps.verifiedPlaceUrl
    || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(business.maps.query)}`,
  searchHref: business.maps.verifiedPlaceUrl
    || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.maps.query)}`,
  embedSrc: `https://www.google.com/maps?q=${encodeURIComponent(business.maps.query)}&output=embed`,
  isVerified: Boolean(business.maps.verifiedPlaceUrl),
};

/** "214, Velachery-Tambaram Main Road, above FB Cakes, Pallikaranai, Chennai 600100" */
export const formattedAddress = (sep = ', ') => {
  const a = business.address;
  return [a.streetAddress, a.landmarkInline, a.locality, `${a.city} ${a.postalCode}`].join(sep);
};

/**
 * Analytics. Keep tracking optional and independent of enquiry delivery.
 * - ga4: existing property, loaded after first interaction/idle, page paths of health pages redacted,
 *   Google signals and ad personalisation off. Set measurementId to null to switch GA4 off.
 * - googleAdsId: the old Google Ads tag is an ad pixel and is OFF by default (owner decision).
 * - firstParty: aggregate, cookieless event counts sent to /api/event.
 */
export const analytics = {
  ga4: { measurementId: 'G-DVFVZY7VY1' },
  googleAdsId: null, // previously 'AW-18053823254'
  firstParty: true,
};

/** Optional Cloudflare Turnstile. Read from the build environment; widget only renders when set. */
export const turnstile = {
  siteKey: process.env.TURNSTILE_SITE_KEY || '',
};
