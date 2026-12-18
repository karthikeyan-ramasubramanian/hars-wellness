#!/usr/bin/env node
/**
 * Har’s Wellness static build. Zero dependencies (Node 20+).
 *
 *   node scripts/build.mjs --mode=production                    release build; fails if any page awaits sign-off
 *   node scripts/build.mjs --mode=production --exclude-pending  release build without pages awaiting sign-off
 *   node scripts/build.mjs --mode=preview                       everything, drafts marked and noindexed
 *
 * Output: dist/ (Cloudflare Pages output directory, see wrangler.jsonc).
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, rm, readdir, copyFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v === undefined ? true : v];
}));
// On Cloudflare Pages (CF_PAGES=1) only the production branch may produce a production build. Every other branch
// deploys to a *.pages.dev preview and is built as a preview (noindex, draft banners, no GA), so a branch preview can
// never be indexed or send hits to the clinic's live analytics property, whatever build command the dashboard runs.
const PRODUCTION_BRANCH = process.env.PRODUCTION_BRANCH || 'main';
const CF_BRANCH = process.env.CF_PAGES === '1' ? process.env.CF_PAGES_BRANCH || '' : null;
const BRANCH_PREVIEW = CF_BRANCH !== null && CF_BRANCH !== PRODUCTION_BRANCH;
const MODE = args.mode === 'preview' || BRANCH_PREVIEW ? 'preview' : 'production';
const EXCLUDE_PENDING = Boolean(args['exclude-pending']);
const DRY_RUN = Boolean(args['dry-run']); // set only by tools/scripts/release-dry-run.mjs (simulated approvals in a temp copy)
const OUT = path.resolve(ROOT, typeof args.out === 'string' ? args.out : 'dist');
const REQUIRED_IN_RELEASE = ['home', 'contact', 'privacy', 'not-found'];

const problems = [];
const warnings = [];
const fail = (msg) => problems.push(msg);
const warn = (msg) => warnings.push(msg);

const hash = (buf, len = 10) => createHash('sha256').update(buf).digest('hex').slice(0, len);
const rel = (p) => path.relative(ROOT, p);

async function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full));
    else out.push(full);
  }
  return out.sort();
}

async function write(file, content) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

/* ------------------------------------------------------------------ */
/* Assets                                                              */
/* ------------------------------------------------------------------ */
const manifest = new Map(); // logical path (img/x.png) -> public URL (/assets/img/x.<hash>.png)

async function copyStatic() {
  const staticDir = path.join(SRC, 'static');
  for (const file of await walk(staticDir)) {
    const logical = path.relative(staticDir, file).split(path.sep).join('/');
    const buf = await readFile(file);
    const ext = path.extname(logical);
    if (ext === '.txt') { // licences: keep their names
      await write(path.join(OUT, 'assets', logical), buf);
      manifest.set(logical, `/assets/${logical}`);
      continue;
    }
    const hashed = logical.replace(new RegExp(`${ext.replace('.', '\\.')}$`), `.${hash(buf)}${ext}`);
    await write(path.join(OUT, 'assets', hashed), buf);
    manifest.set(logical, `/assets/${hashed}`);
  }
  // Root-level icons browsers request by convention.
  await copyFile(path.join(staticDir, 'img/favicon.ico'), path.join(OUT, 'favicon.ico'));
  await copyFile(path.join(staticDir, 'img/apple-touch-icon.png'), path.join(OUT, 'apple-touch-icon.png'));
}

const minifyCss = (css) => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();

async function buildCss() {
  const dir = path.join(SRC, 'styles');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.css')).sort();
  let css = '';
  for (const f of files) css += `${await readFile(path.join(dir, f), 'utf8')}\n`;
  css = css.replace(/url\("\/assets\/([^"]+)"\)/g, (m, logical) => {
    const url = manifest.get(logical);
    if (!url) { fail(`CSS references a missing asset: ${logical}`); return m; }
    return `url("${url}")`;
  });
  const min = minifyCss(css);
  const name = `css/site.${hash(min)}.css`;
  await write(path.join(OUT, 'assets', name), min);
  manifest.set('css/site.css', `/assets/${name}`);
  return Buffer.byteLength(min);
}

async function buildJs() {
  const sizes = {};
  const rules = (await readFile(path.join(ROOT, 'shared/enquiry-rules.mjs'), 'utf8'))
    .replace(/^export\s+(const|function|let)\s/gm, '$1 ');
  if (/\bexport\b|\bimport\b/.test(rules.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''))) fail('shared/enquiry-rules.mjs must not use imports or re-exports');

  for (const file of ['site.js', 'enquiry.js']) {
    let code = await readFile(path.join(SRC, 'scripts', file), 'utf8');
    if (code.includes('/*__ENQUIRY_RULES__*/')) code = code.replace('/*__ENQUIRY_RULES__*/', rules);
    try {
      new vm.Script(code, { filename: file }); // syntax check only, never executed
    } catch (e) {
      fail(`JavaScript syntax error in ${file}: ${e.message}`);
    }
    const name = `js/${file.replace(/\.js$/, '')}.${hash(code)}.js`;
    await write(path.join(OUT, 'assets', name), code);
    manifest.set(`js/${file}`, `/assets/${name}`);
    sizes[file] = Buffer.byteLength(code);
  }
  return sizes;
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */
async function loadPages() {
  const files = (await walk(path.join(SRC, 'pages'))).filter((f) => f.endsWith('.mjs'));
  const pages = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(f).href);
    const list = Array.isArray(mod.default) ? mod.default : [mod.default];
    for (const p of list) {
      if (!p || !p.id || !p.path || !p.render) { fail(`${rel(f)} does not export a valid page`); continue; }
      p.source = rel(f);
      pages.push(p);
    }
  }
  const ids = new Set();
  const paths = new Set();
  for (const p of pages) {
    if (ids.has(p.id)) fail(`Duplicate page id: ${p.id}`);
    if (paths.has(p.path)) fail(`Duplicate page path: ${p.path}`);
    ids.add(p.id);
    paths.add(p.path);
    if (!p.output) p.output = p.path === '/' ? 'index.html' : `${p.path.replace(/^\//, '')}.html`;
  }
  return pages.sort((a, b) => (a.order ?? 50) - (b.order ?? 50) || a.path.localeCompare(b.path));
}

const stripTags = (s) => s
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<template[\s\S]*?<\/template>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, '’').replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ');

/** Claims that must never be published (docs/SEO_GEO_AEO_STRATEGY.md → Claims policy). */
const BANNED = [
  { re: /\bcur(e|es|ed|ing|able)\b/gi, label: 'cure claim' },
  { re: /\b(100|99)\s?%/g, label: 'percentage outcome claim' },
  { re: /\bguarantee(d|s)?\b/gi, label: 'guarantee' },
  { re: /\bno side[- ]effects?\b|\bzero side[- ]effects?\b|\bwithout (any )?side[- ]effects?\b/gi, label: 'side-effect claim' },
  { re: /\bpermanent(ly)?\b/gi, label: 'permanence claim' },
  { re: /\bmiracle|\bmagic(al)?\b/gi, label: 'miracle claim' },
  { re: /\bbest (clinic|doctor|naturopath|treatment|results?)\b/gi, label: 'superlative claim' },
  { re: /\baccredit(ed|ation)\b|\bTNCEA\b|\baward[- ]winning\b|\bcertified by\b/gi, label: 'unverified accreditation' },
  { re: /\b\d[\d,]*\+?\s+(happy )?(patients|clients|customers)\b|\byears? of experience\b/gi, label: 'unverified statistic' },
  { re: /\bdetoxif(y|ies|ication) (your|the) (body|blood|liver)\b|\bflush(es)? out toxins\b|\bremoves? toxins\b/gi, label: 'detox mechanism claim' },
];
const NEGATION = /\b(not|no|never|cannot|can’t|can't|isn’t|isn't|doesn’t|doesn't|don’t|don't|rather than|without|nor|avoid|unlike|instead of|little scientific evidence|does not|is not|will not|won’t)\b/i;

function lintClaims(page, htmlDoc) {
  const text = stripTags(htmlDoc);
  for (const { re, label } of BANNED) {
    for (const m of text.matchAll(re)) {
      const start = Math.max(0, m.index - 80);
      const ctx = text.slice(start, m.index + m[0].length + 40);
      // Allowed only when the sentence itself denies or qualifies the claim.
      const sentenceStart = Math.max(text.lastIndexOf('.', m.index), text.lastIndexOf('?', m.index), text.lastIndexOf('!', m.index), start);
      const sentence = text.slice(sentenceStart, m.index + m[0].length + 60);
      if (!NEGATION.test(sentence)) fail(`${page.path}: ${label}: “…${ctx.trim()}…”`);
    }
  }
}

function lintPage(page, htmlDoc) {
  const h1 = (htmlDoc.match(/<h1\b/g) || []).length;
  if (h1 !== 1) fail(`${page.path}: expected exactly one <h1>, found ${h1}`);
  // Search results truncate titles by pixel width (~600 px); the brand suffix may be cut, the topic must not be.
  if (!page.title || page.title.length > 75) warn(`${page.path}: title is ${page.title ? page.title.length : 0} characters (aim for 30-70)`);
  if (!page.description || page.description.length < 70 || page.description.length > 165) warn(`${page.path}: meta description is ${page.description ? page.description.length : 0} characters (aim for 70-160)`);
  for (const m of htmlDoc.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    if (!/\balt="/.test(tag)) fail(`${page.path}: image without alt: ${tag.slice(0, 120)}`);
    if (!/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) fail(`${page.path}: image without width/height: ${tag.slice(0, 120)}`);
  }
  if (/\son[a-z]+="/i.test(htmlDoc)) fail(`${page.path}: inline event handler found (blocked by CSP)`);
  if (/\sstyle="/i.test(htmlDoc)) fail(`${page.path}: inline style attribute found (blocked by CSP)`);
  if (/target="_blank"(?![^>]*rel="[^"]*noopener)/.test(htmlDoc)) fail(`${page.path}: target=_blank without rel=noopener`);
  for (const m of htmlDoc.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { fail(`${page.path}: invalid JSON-LD: ${e.message}`); }
  }
  for (const m of htmlDoc.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (m[1].trim() && m[1].trim() !== BOOT) fail(`${page.path}: unexpected inline script (not allowed by CSP)`);
  }
  const ids = [...htmlDoc.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail(`${page.path}: duplicate id(s): ${[...new Set(dupes)].join(', ')}`);
  if (MODE === 'production' && /review-banner|review-note/.test(htmlDoc)) fail(`${page.path}: reviewer notes leaked into a production build`);
  lintClaims(page, htmlDoc);
}

let BOOT = '';

/* ------------------------------------------------------------------ */
/* Generated files                                                     */
/* ------------------------------------------------------------------ */
function sitemapXml(site, pages) {
  const urls = pages
    .filter((p) => p.sitemap !== false && !p.robots)
    .map((p) => `  <url>\n    <loc>${site.origin}${p.path}</loc>${p.updated ? `\n    <lastmod>${p.updated}</lastmod>` : ''}\n  </url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function robotsTxt(site) {
  if (MODE === 'preview') return '# Preview build: not for indexing.\nUser-agent: *\nDisallow: /\n';
  return [
    '# Har’s Wellness: all public pages may be crawled, including by search and AI assistants.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${site.origin}/sitemap.xml`,
    '',
  ].join('\n');
}

function headersFile({ bootHash, turnstileOn, gaOn }) {
  const scriptSrc = ["'self'", `'sha256-${bootHash}'`];
  const connectSrc = ["'self'"];
  const imgSrc = ["'self'", 'data:'];
  const frameSrc = ['https://www.google.com', 'https://maps.google.com'];
  if (gaOn) {
    scriptSrc.push('https://www.googletagmanager.com');
    connectSrc.push('https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com');
    imgSrc.push('https://*.google-analytics.com', 'https://www.googletagmanager.com');
  }
  if (turnstileOn) {
    scriptSrc.push('https://challenges.cloudflare.com');
    frameSrc.push('https://challenges.cloudflare.com');
  }
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self'",
    `img-src ${imgSrc.join(' ')}`,
    "font-src 'self'",
    `connect-src ${connectSrc.join(' ')}`,
    `frame-src ${frameSrc.join(' ')}`,
    "manifest-src 'self'",
    "worker-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
  return `# Generated by scripts/build.mjs. Do not edit by hand.
/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  ! Access-Control-Allow-Origin

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/favicon.ico
  Cache-Control: public, max-age=604800

/apple-touch-icon.png
  Cache-Control: public, max-age=604800

/enquiry-received
  X-Robots-Tag: noindex

/enquiry-problem
  X-Robots-Tag: noindex

https://:project.pages.dev/*
  X-Robots-Tag: noindex

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`;
}

/**
 * URLs that are live on the current site. If one of these pages is held back for sign-off in a release, it gets a
 * TEMPORARY (302) redirect to the first published fallback, so existing links and bookmarks never hit a 404.
 * The redirect disappears automatically once the page is approved and built.
 */
const LIVE_PATH_FALLBACKS = {
  '/about': ['/'],
  '/naturopathy': ['/services', '/'],
  '/aesthetic': ['/services', '/'],
  '/testimonials': ['/about', '/'],
};

/** Old URLs → best current page. Each rule lists fallbacks in case a target is held back for review. */
const REDIRECTS = [
  ['/doctors', ['/dr-thamaraiselvi', '/about', '/']],
  ['/doctors.html', ['/dr-thamaraiselvi', '/about', '/']],
  ['/departments', ['/services', '/']],
  ['/departments.html', ['/services', '/']],
  ['/department-details', ['/services', '/']],
  ['/department-details.html', ['/services', '/']],
  ['/service-details', ['/services', '/']],
  ['/service-details.html', ['/services', '/']],
  ['/appointment', ['/contact']],
  ['/appointment.html', ['/contact']],
  ['/gallery', ['/about', '/']],
  ['/gallery.html', ['/about', '/']],
  ['/terms', ['/privacy', '/']],
  ['/terms.html', ['/privacy', '/']],
  ['/privacy-policy', ['/privacy', '/']],
  ['/starter-page', ['/']],
  ['/starter-page.html', ['/']],
  ['/MediNest/*', ['/']],
  ['/blog', ['/knowledge-centre', '/']],
  ['/blog/*', ['/knowledge-centre', '/']],
  ['/knowledge-centre/', ['/knowledge-centre', '/']],
  ['/health-knowledge-centre', ['/knowledge-centre', '/']],
  ['/contact.php', ['/contact']],
  ['/forms/*', ['/contact']],
  ['/home', ['/']],
  ['/index', ['/']],
  ['/womens-wellness', ['/pcos-lifestyle-support', '/services', '/']],
  ['/pcos', ['/pcos-lifestyle-support', '/services', '/']],
  ['/pcos-management', ['/pcos-lifestyle-support', '/services', '/']],
  ['/face-sculpting-massage', ['/manual-facial-lifting', '/aesthetic', '/']],
  ['/facial-lifting', ['/manual-facial-lifting', '/aesthetic', '/']],
  ['/yoga-and-wellness', ['/yoga', '/services', '/']],
  ['/doctor', ['/dr-thamaraiselvi', '/about', '/']],
  ['/faqs', ['/faq', '/']],
];

function redirectsFile(publishedPaths) {
  const lines = ['# Generated by scripts/build.mjs: permanent redirects from retired URLs.',
    '# Exact paths first, then patterns: Cloudflare treats exact rules placed after a splat as dynamic (slower, lower limit).'];
  const isDynamic = (from) => /[*:]/.test(from);
  for (const [from, targets] of Object.entries(LIVE_PATH_FALLBACKS)) {
    if (publishedPaths.has(from)) continue;
    const to = targets.find((t) => publishedPaths.has(t)) || '/';
    lines.push(`${from} ${to} 302`, `${from}.html ${to} 302`); // the old site linked to .html URLs
  }
  const ordered = [...REDIRECTS.filter(([from]) => !isDynamic(from)), ...REDIRECTS.filter(([from]) => isDynamic(from))];
  for (const [from, targets] of ordered) {
    const to = targets.find((t) => publishedPaths.has(t)) || '/';
    lines.push(`${from} ${to} 301`);
  }
  return `${lines.join('\n')}\n`;
}

function webManifest(site, asset) {
  return JSON.stringify({
    name: `${site.name} - ${site.descriptor}`,
    short_name: site.name,
    start_url: '/',
    display: 'browser',
    background_color: '#FAF7F0',
    theme_color: '#FAF7F0',
    icons: [
      { src: asset('img/icon-192.png'), sizes: '192x192', type: 'image/png' },
      { src: asset('img/icon-512.png'), sizes: '512x512', type: 'image/png' },
      { src: asset('img/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2);
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */
async function main() {
  const t0 = Date.now();
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const { site, analytics, turnstile, practitioner } = await import(pathToFileURL(path.join(SRC, 'site.config.mjs')).href);
  const { setPublishedPages, tidy } = await import(pathToFileURL(path.join(SRC, 'lib/html.mjs')).href);
  const { documentShell, BOOT_SCRIPT } = await import(pathToFileURL(path.join(SRC, 'lib/layout.mjs')).href);
  const { reviewOf } = await import(pathToFileURL(path.join(SRC, 'data/review.mjs')).href);
  const { testimonials } = await import(pathToFileURL(path.join(SRC, 'data/testimonials.mjs')).href);
  BOOT = BOOT_SCRIPT;

  await copyStatic();
  const cssBytes = await buildCss();
  const jsSizes = await buildJs();

  const all = await loadPages();
  const approved = (p) => reviewOf(p.id).status === 'approved';
  const pending = all.filter((p) => !approved(p));
  let included = all;
  if (MODE === 'production') {
    const blocking = pending.filter((p) => REQUIRED_IN_RELEASE.includes(p.id));
    if (pending.length && !EXCLUDE_PENDING) {
      fail(`Release blocked: ${pending.length} page(s) await sign-off in src/data/review.mjs: ${pending.map((p) => p.id).join(', ')}.\n    Build a preview with --mode=preview, or release only approved pages with --exclude-pending.`);
    } else if (blocking.length) {
      fail(`Release blocked: required page(s) not approved: ${blocking.map((p) => p.id).join(', ')}`);
    }
    included = all.filter(approved);
    // Sign-off integrity: the site names the practitioner as reviewer, so a clinical approval must be recorded in
    // the practitioner's name, with a real date. Simulated approvals are only accepted in a release dry run.
    const today = new Date().toISOString().slice(0, 10);
    for (const p of included) {
      const r = reviewOf(p.id);
      if (r.by === 'DRY RUN' && !DRY_RUN) { fail(`${p.id}: simulated "DRY RUN" approval in src/data/review.mjs; a real sign-off is required`); continue; }
      if (r.on === null && /utility/.test(String(r.by))) continue; // utility pages (404, form results)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(r.on)) || r.on > today) fail(`${p.id}: approval date "${r.on}" must be a real date (YYYY-MM-DD), not in the future`);
      if (!r.by) fail(`${p.id}: approval must record who signed it off (by)`);
      if (p.clinical && r.by !== practitioner.name && !(DRY_RUN && r.by === 'DRY RUN')) {
        fail(`${p.id}: clinical page approved by "${r.by}"; only ${practitioner.name} can sign off clinical content`);
      }
    }
  }
  setPublishedPages(included);
  const publishedPaths = new Set(included.map((p) => p.path));

  const asset = (logical) => {
    const url = manifest.get(logical);
    if (!url) throw new Error(`Unknown asset: ${logical}`);
    return url;
  };
  const ctx = {
    mode: MODE,
    asset,
    review: (p) => reviewOf(p.id),
    isDraft: (p) => MODE === 'preview' && !approved(p),
    pagesWhere: (fn) => included.filter(fn),
    allPages: included,
  };

  const rendered = new Map();
  const seenTitles = new Map();
  const seenDescriptions = new Map();
  for (const page of included) {
    let out;
    try {
      out = page.render.call(page, ctx);
    } catch (e) {
      fail(`${page.path}: render failed: ${e.stack || e.message}`);
      continue;
    }
    const doc = tidy(String(documentShell(ctx, page, out)));
    lintPage(page, doc);
    if (page.robots !== 'noindex') {
      if (seenTitles.has(page.title)) fail(`Duplicate <title> on ${page.path} and ${seenTitles.get(page.title)}`);
      if (seenDescriptions.has(page.description)) fail(`Duplicate meta description on ${page.path} and ${seenDescriptions.get(page.description)}`);
      seenTitles.set(page.title, page.path);
      seenDescriptions.set(page.description, page.path);
    }
    rendered.set(page.path, { page, doc });
    await write(path.join(OUT, page.output), doc);
  }

  // Link check: every internal href resolves to a page in this build (and its #fragment exists), or to a file.
  const idsByPath = new Map([...rendered].map(([p, { doc }]) => [p, new Set([...doc.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  for (const [from, { doc }] of rendered) {
    for (const m of doc.matchAll(/\shref="([^"]+)"/g)) {
      const href = m[1].replace(/&amp;/g, '&');
      if (/^(https?:|mailto:|tel:|data:)/.test(href)) continue;
      if (href.startsWith('#')) {
        if (href.length > 1 && !idsByPath.get(from).has(href.slice(1))) fail(`${from}: broken in-page link ${href}`);
        continue;
      }
      if (href.startsWith('/assets/') || ['/favicon.ico', '/apple-touch-icon.png', '/site.webmanifest'].includes(href)) {
        if (!existsSync(path.join(OUT, href.split('?')[0]))) {
          if (href !== '/site.webmanifest') fail(`${from}: missing file ${href}`);
        }
        continue;
      }
      const [p, frag] = href.split('#');
      const target = p.split('?')[0];
      if (!rendered.has(target)) { fail(`${from}: link to ${href} does not resolve to a page in this build`); continue; }
      if (frag && !idsByPath.get(target).has(frag)) fail(`${from}: link to ${href} (#${frag} not found on ${target})`);
    }
  }

  // Testimonials without confirmed consent must never ship in a release.
  if (MODE === 'production') {
    for (const t of testimonials.filter((x) => x.consent !== 'confirmed')) {
      const probe = t.quote.slice(0, 40).replace(/'/g, '&#39;');
      for (const [p, { doc }] of rendered) if (doc.includes(probe)) fail(`${p}: testimonial ${t.id} has no recorded consent`);
    }
  }

  // Generated files
  const bootHash = createHash('sha256').update(BOOT_SCRIPT).digest('base64');
  await write(path.join(OUT, 'sitemap.xml'), sitemapXml(site, included));
  await write(path.join(OUT, 'robots.txt'), robotsTxt(site));
  await write(path.join(OUT, '_headers'), headersFile({ bootHash, turnstileOn: Boolean(turnstile.siteKey), gaOn: MODE === 'production' && Boolean(analytics.ga4?.measurementId) }));
  await write(path.join(OUT, '_redirects'), redirectsFile(publishedPaths));
  await write(path.join(OUT, 'site.webmanifest'), webManifest(site, asset));
  if (!rendered.has('/404')) fail('No 404 page was built (src/pages/not-found.mjs).');

  // House style (owner's request, 18 Dec 2026): no em dashes and no en dashes anywhere in the published site, in
  // every build mode. Write a hyphen, comma, colon, full stop or brackets instead (ranges: "9 am - 8 pm", "Mon-Sat").
  const DASHES = { 'em dash': /\u2014|&mdash;|&#8212;|&#x2014;/gi, 'en dash': /\u2013|&ndash;|&#8211;|&#x2013;/gi };
  for (const file of await walk(OUT)) {
    if (!/\.(html|js|css|txt|xml|json|webmanifest)$|[\\/]_(headers|redirects)$/.test(file)) continue;
    const text = await readFile(file, 'utf8');
    for (const [name, re] of Object.entries(DASHES)) {
      const found = text.match(re);
      if (!found) continue;
      const at = text.search(re);
      const near = text.slice(Math.max(0, at - 40), at + 40).replace(/\s+/g, ' ');
      fail(`${rel(file)}: ${name} found (${found.length} in this file), first near "${near}". Use a hyphen, comma, colon, full stop or brackets`);
    }
  }

  // Report
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  console.log(`\nHar’s Wellness build, mode: ${MODE}${EXCLUDE_PENDING && MODE === 'production' ? ' (pending pages excluded)' : ''}`);
  if (BRANCH_PREVIEW && args.mode !== 'preview') console.log(`  Cloudflare Pages branch "${CF_BRANCH}" is not the production branch "${PRODUCTION_BRANCH}": built as a preview (noindex, no analytics).`);
  console.log(`  Output: ${rel(OUT)}/  ·  CSS ${kb(cssBytes)}  ·  JS ${Object.entries(jsSizes).map(([f, n]) => `${f} ${kb(n)}`).join(', ')}`);
  console.log(`  Pages built: ${rendered.size}${MODE === 'preview' ? ` (${pending.length} draft${pending.length === 1 ? '' : 's'} awaiting sign-off)` : ''}`);
  for (const [p, { page, doc }] of rendered) {
    const draft = ctx.isDraft(page) ? '  [draft]' : '';
    console.log(`    ${p.padEnd(52)} ${kb(Buffer.byteLength(doc)).padStart(8)}${draft}`);
  }
  if (MODE === 'production' && pending.length && EXCLUDE_PENDING) {
    console.log(`  Held back for sign-off: ${pending.map((p) => p.path).join(', ')}`);
    const temp = pending.map((p) => p.path).filter((x) => LIVE_PATH_FALLBACKS[x]);
    if (temp.length) console.log(`  Temporary 302 for live URLs held back: ${temp.join(', ')}`);
  }
  if (warnings.length) {
    console.log(`\n  Warnings (${warnings.length}):`);
    for (const w of warnings) console.log(`    - ${w}`);
  }
  if (problems.length) {
    console.error(`\n  Build failed (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
    for (const p of problems) console.error(`    ✗ ${p}`);
    process.exitCode = 1;
    return;
  }
  console.log(`\n  Done in ${Date.now() - t0} ms.`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
