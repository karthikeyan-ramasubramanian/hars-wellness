/**
 * Release sign-off register.
 *
 * Every page starts as `pending`. Before release, the owner (business facts) and Dr. Thamaraiselvi P
 * (clinical content) read the preview and record approval here, e.g.
 *
 *   home: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2027-01-05' },
 *
 * `npm run build` refuses to build while any page is pending; `npm run build:release` (`--exclude-pending`)
 * leaves pending pages (and every link to them) out of the release. Home, contact and privacy must be approved.
 * Clinical pages must be approved in the practitioner's name (`by: 'Dr. Thamaraiselvi P'`): the site shows
 * "Reviewed by Dr. Thamaraiselvi P" and the build refuses a clinical approval recorded by anyone else.
 * The approval date (`on`, 2026-12-19, not in the future) is shown as the reviewed/published date.
 */
export const approvals = {
  home: { status: 'approved', by: 'Karthikeyan R M', on: '2026-12-18' },
contact: { status: 'approved', by: 'Karthikeyan R M', on: '2026-12-18' },
privacy: { status: 'approved', by: 'Karthikeyan R M', on: '2026-12-18' },
  about: { status: 'approved', by: 'Karthikeyan R M', on: '2026-12-19' },
  doctor: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  services: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  naturopathy: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  aesthetic: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'facial-lifting': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  pcos: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  yoga: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  testimonials: { status: 'approved', by: 'Karthikeyan R M', on: '2026-12-19' },
  faq: { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'knowledge-centre': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'article-pcos-guide': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'article-facial-lifting-guide': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'article-lifting-vs-cupping': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'article-double-chin': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'article-after-30': { status: 'approved', by: 'Dr. Thamaraiselvi P', on: '2026-12-19' },
  'not-found':        { status: 'approved', by: 'n/a (utility page)', on: null },
'enquiry-received': { status: 'approved', by: 'n/a (utility page)', on: null },
'enquiry-problem':  { status: 'approved', by: 'n/a (utility page)', on: null },
};

export const reviewOf = (id) => approvals[id] || { status: 'approved' };
