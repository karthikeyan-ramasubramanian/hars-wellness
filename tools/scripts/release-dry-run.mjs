#!/usr/bin/env node
/**
 * Release dry run: proves what a production build would publish once pages are signed off, WITHOUT
 * touching the real sign-off register. Copies the site source to a temporary folder, marks pages as
 * approved there (as "DRY RUN"), builds in production mode and checks the output.
 *
 *   node scripts/release-dry-run.mjs [--hold testimonials,privacy] [--keep /tmp/folder]
 *
 * The output folder is temporary and must never be deployed.
 */
import { cp, mkdtemp, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const holdArg = process.argv.indexOf('--hold');
const HOLD = holdArg > -1 ? process.argv[holdArg + 1].split(',') : ['testimonials'];
const keepArg = process.argv.indexOf('--keep');
const KEEP = keepArg > -1 ? path.resolve(process.argv[keepArg + 1]) : null; // copy the output here (local measurement only)

const tmp = await mkdtemp(path.join(tmpdir(), 'hw-dryrun-'));
for (const dir of ['src', 'scripts', 'shared']) await cp(path.join(ROOT, dir), path.join(tmp, dir), { recursive: true });

const reviewFile = path.join(tmp, 'src/data/review.mjs');
let review = await readFile(reviewFile, 'utf8');
review = review.replace(/^(\s+'?([\w-]+)'?): \{ status: 'pending' \},$/gm, (line, key, id) => (HOLD.includes(id)
  ? line
  : `${key}: { status: 'approved', by: 'DRY RUN', on: '2026-12-18' },`));
await writeFile(reviewFile, review);

const out = path.join(tmp, 'dist');
let log = '';
let ok = true;
try {
  log = execFileSync(process.execPath, ['scripts/build.mjs', '--mode=production', '--exclude-pending', '--dry-run'], { cwd: tmp, encoding: 'utf8' });
} catch (e) {
  ok = false;
  log = `${e.stdout || ''}${e.stderr || ''}`;
}
console.log(log.trim());
if (!ok) { console.log('\nDRY RUN: production build FAILED (see above).'); process.exit(1); }

const files = (await readdir(out, { recursive: true })).filter((f) => f.endsWith('.html'));
const checks = [];
const check = (label, pass, detail = '') => checks.push({ label, pass, detail });
let notes = 0; let noindex = 0; let canonicalMissing = 0; let reviewed = 0;
for (const f of files) {
  const doc = await readFile(path.join(out, f), 'utf8');
  if (/review-note|review-banner|Preview draft/.test(doc)) notes += 1;
  const isUtility = /^(404|enquiry-received|enquiry-problem)\.html$/.test(f);
  if (!isUtility && /noindex/.test(doc)) noindex += 1;
  if (!isUtility && !/rel="canonical"/.test(doc)) canonicalMissing += 1;
  if (/"lastReviewed":"2026-12-18"|"datePublished":"2026-12-18"/.test(doc)) reviewed += 1;
}
const robots = await readFile(path.join(out, 'robots.txt'), 'utf8');
const sitemap = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
const footerHasStories = (await readFile(path.join(out, 'index.html'), 'utf8')).includes('href="/testimonials"');
check('no reviewer notes or draft banners in any page', notes === 0, `${notes} page(s) with notes`);
check('content pages are indexable', noindex === 0, `${noindex} page(s) noindex`);
check('content pages have a canonical URL', canonicalMissing === 0, `${canonicalMissing} missing`);
check('robots.txt allows crawling and lists the sitemap', /Allow: \//.test(robots) && /Sitemap: https:\/\/harswellness\.in\/sitemap\.xml/.test(robots));
check('sitemap excludes utility pages', !/enquiry-received|enquiry-problem|\/404/.test(sitemap));
check('clinical pages carry review dates in structured data', reviewed > 0, `${reviewed} page(s)`);
// The simulated sign-off must be visible as such, and must never name the practitioner as reviewer.
let namesPractitioner = 0; let showsDryRun = 0;
for (const f of files) {
  const doc = await readFile(path.join(out, f), 'utf8');
  if (/"reviewedBy"/.test(doc)) namesPractitioner += 1;
  if (/Reviewed by DRY RUN/.test(doc)) showsDryRun += 1;
}
check('simulated approvals never claim a review by the practitioner (no reviewedBy, visible "DRY RUN")', namesPractitioner === 0 && showsDryRun > 0, `${showsDryRun} page(s) show DRY RUN`);
const redirects = await readFile(path.join(out, '_redirects'), 'utf8');
for (const id of HOLD) {
  if (id === 'testimonials') {
    check('held-back testimonials page is not linked anywhere', !footerHasStories);
    check('held-back live URL /testimonials gets a temporary redirect (no 404)', /^\/testimonials \/about 302$/m.test(redirects));
  }
}
console.log(`\nDRY RUN checks (held back: ${HOLD.join(', ') || 'none'}; ${files.length} HTML files):`);
for (const c of checks) console.log(`  ${c.pass ? 'PASS' : 'FAIL'}  ${c.label}${c.detail ? ` — ${c.detail}` : ''}`);
if (KEEP) { await rm(KEEP, { recursive: true, force: true }); await cp(out, KEEP, { recursive: true }); console.log(`\nOutput kept at ${KEEP} (never deploy it: approvals were simulated).`); }
await rm(tmp, { recursive: true, force: true });
process.exitCode = checks.every((c) => c.pass) ? 0 : 1;
