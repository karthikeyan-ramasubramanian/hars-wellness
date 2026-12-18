/**
 * Tiny, dependency-free HTML templating.
 *
 * html`<p>${text}</p>` escapes every interpolated string. Nested html`` results, arrays of them and
 * raw() values pass through untouched. null/undefined/false render as nothing.
 */

export class SafeHTML {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const raw = (value) => new SafeHTML(String(value ?? ''));

const render = (value) => {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (value instanceof SafeHTML) return value.value;
  if (Array.isArray(value)) return value.map(render).join('');
  return esc(value);
};

export const html = (strings, ...values) => {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += render(values[i]) + strings[i + 1];
  return new SafeHTML(out);
};

/** Attribute string from an object. Boolean true → bare attribute; null/false/undefined → omitted. */
export const attrs = (obj = {}) => raw(
  Object.entries(obj)
    .filter(([, v]) => v !== null && v !== undefined && v !== false)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`))
    .join('')
);

/* ------------------------------------------------------------------ */
/* Internal links that know which pages are published in this build.  */
/* ------------------------------------------------------------------ */

const registry = { published: new Set(), titles: new Map() };

export const setPublishedPages = (pages) => {
  registry.published = new Set(pages.map((p) => p.path));
  registry.titles = new Map(pages.map((p) => [p.path, p.navLabel || p.title]));
};

export const isPublished = (path) => {
  const base = String(path).split('#')[0].split('?')[0] || '/';
  return registry.published.has(base);
};

/**
 * Internal link. If the target page is not part of this build (e.g. held back for clinical review),
 * the text is rendered without a link so no broken link is ever emitted.
 */
export const a = (path, text, extra = {}) => {
  if (!isPublished(path)) return html`${text}`;
  return html`<a href="${path}"${attrs(extra)}>${text}</a>`;
};

/** External link (opens in the same tab unless newTab). */
export const ext = (href, text, { newTab = false, ...extra } = {}) =>
  html`<a href="${href}"${attrs({ ...(newTab ? { target: '_blank', rel: 'noopener' } : { rel: 'noopener' }), ...extra })}>${text}${newTab ? html`<span class="visually-hidden"> (opens in a new tab)</span>` : ''}</a>`;

/** Collapse whitespace in generated HTML without touching <pre>, <textarea> or <script>. */
export const tidy = (doc) => {
  const keep = [];
  const masked = doc.replace(/<(pre|textarea|script)\b[\s\S]*?<\/\1>/gi, (m) => { keep.push(m); return `\u0000${keep.length - 1}\u0000`; });
  return masked
    .replace(/\n\s*\n+/g, '\n')
    .replace(/^[ \t]+/gm, '')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => keep[Number(i)]);
};
