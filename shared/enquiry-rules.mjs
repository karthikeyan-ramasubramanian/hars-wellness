/**
 * Enquiry validation rules shared by the browser (bundled into enquiry.js by the build)
 * and the Cloudflare Pages Function (functions/api/enquiry.js). Plain ES2020, no imports.
 */

export const LIMITS = { name: 80, note: 300, phoneRaw: 24 };

export const TOPIC_LABELS = {
  consultation: 'Naturopathy consultation',
  'womens-wellness': 'Women’s wellness or PCOS support',
  'facial-lifting': 'Manual facial lifting or face sculpting',
  skin: 'Facial or skin treatment',
  'detox-diet': 'Detox or diet programme',
  yoga: 'Yoga',
  other: 'Something else',
};

export const CALLBACK_LABELS = {
  any: 'Any time',
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
};

/** Coarse "how the visitor reached the website" categories (no URLs, no identifiers). */
export const SOURCE_LABELS = {
  direct: 'Typed the address or used a bookmark',
  google: 'Google search',
  google_business_profile: 'Google Business Profile / Maps',
  other_search: 'Another search engine',
  ai_assistant: 'An AI assistant',
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  whatsapp: 'WhatsApp',
  referral: 'Another website',
  campaign: 'A tagged campaign link',
};

/** Accepts 98765 43210, 098765 43210, +91 98765 43210, 0091…, 91…; returns the 10-digit number or null. */
export function normalisePhone(input) {
  let d = String(input == null ? '' : input).replace(/[\s\-().\u00a0]/g, '');
  if (d.startsWith('+91')) d = d.slice(3);
  else if (d.startsWith('0091')) d = d.slice(4);
  else if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

/** Removes control characters (keeps line breaks in multi-line fields), trims and collapses spaces. */
export function cleanText(value, { multiline = false } = {}) {
  let s = String(value == null ? '' : value).normalize('NFC');
  s = multiline
    ? s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    : s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ');
  s = multiline
    ? s.split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n')
    : s.replace(/\s+/g, ' ');
  return s.trim();
}

const LINKISH = /(https?:\/\/|www\.|\.(com|net|org|ru|xyz|top|info|io)\b)/i;

const isTrue = (v) => v === true || v === 'on' || v === 'true' || v === 'yes' || v === '1';

/**
 * Validates and normalises an enquiry. Error messages are written for the person filling the form.
 * Returns { ok, errors: { field: message }, data }.
 */
export function validateEnquiry(input) {
  const errors = {};
  const src = input || {};

  const name = cleanText(src.name);
  if (!name) errors.name = 'Enter your name.';
  else if (name.length < 2) errors.name = 'Enter your full name.';
  else if (name.length > LIMITS.name) errors.name = `Your name must be ${LIMITS.name} characters or fewer.`;
  else if (/[<>{}[\]\\|^`~@#$%*=_+]/.test(name) || LINKISH.test(name)) errors.name = 'Enter your name using letters only.';

  const phoneRaw = cleanText(src.phone);
  const phone = phoneRaw.length <= LIMITS.phoneRaw ? normalisePhone(phoneRaw) : null;
  if (!phoneRaw) errors.phone = 'Enter your mobile number.';
  else if (!phone) errors.phone = 'Enter a 10-digit Indian mobile number, like 98765 43210.';

  const topic = cleanText(src.topic);
  if (topic && !Object.prototype.hasOwnProperty.call(TOPIC_LABELS, topic)) errors.topic = 'Choose an option from the list.';

  const callback = cleanText(src.callback) || 'any';
  if (!Object.prototype.hasOwnProperty.call(CALLBACK_LABELS, callback)) errors.callback = 'Choose a time from the list.';

  const note = cleanText(src.note, { multiline: true });
  if (note.length > LIMITS.note) errors.note = `Keep your note to ${LIMITS.note} characters or fewer (you have ${note.length}).`;
  else if (LINKISH.test(note)) errors.note = 'Please remove web links from your note.';

  if (!isTrue(src.consent)) errors.consent = 'Tick the box to let the clinic contact you about this request.';

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    data: { name, phone, topic: topic || '', callback, note },
  };
}

/** Order in which fields appear on the form (for the error summary). */
export const FIELD_ORDER = ['name', 'phone', 'topic', 'callback', 'note', 'consent'];
