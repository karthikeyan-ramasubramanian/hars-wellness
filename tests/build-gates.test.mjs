/**
 * Release gates: production builds must refuse anything that would publish unreviewed, falsely attributed or
 * non-consented content. Each test builds a temporary copy of the site with a modified sign-off register.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCTOR = 'Dr. Thamaraiselvi P';

/**
 * Copy the site, rewrite every pending approval with `approve(id)` (null = keep pending), build, return the result.
 * `prepare(tmp)`, if given, can change the copied source before the build runs.
 */
async function buildWith(approve, extraArgs = ['--exclude-pending'], env = {}, prepare = null) {
  const tmp = await mkdtemp(path.join(tmpdir(), 'hw-gates-'));
  for (const dir of ['src', 'scripts', 'shared']) await cp(path.join(ROOT, dir), path.join(tmp, dir), { recursive: true });
  const file = path.join(tmp, 'src/data/review.mjs');
  const register = (await readFile(file, 'utf8')).replace(/^(\s+'?([\w-]+)'?): \{ status: 'pending' \},$/gm, (line, key, id) => {
    const rec = approve(id);
    return rec ? `${key}: ${JSON.stringify(rec)},` : line;
  });
  await writeFile(file, register);
  if (prepare) await prepare(tmp);
  let output = ''; let ok = true;
  try {
    // Cloudflare's build variables are cleared unless a test sets them, so these gates behave the same in any CI.
    const runEnv = { ...process.env, CF_PAGES: '', CF_PAGES_BRANCH: '', PRODUCTION_BRANCH: '', ...env };
    output = execFileSync(process.execPath, ['scripts/build.mjs', '--mode=production', ...extraArgs], { cwd: tmp, encoding: 'utf8', stdio: 'pipe', env: runEnv });
  } catch (e) { ok = false; output = `${e.stdout || ''}${e.stderr || ''}`; }
  const read = async (rel) => readFile(path.join(tmp, 'dist', rel), 'utf8');
  return { ok, output, read, cleanup: () => rm(tmp, { recursive: true, force: true }) };
}

const allByDoctor = (id) => (id === 'testimonials' ? null : { status: 'approved', by: DOCTOR, on: '2026-12-01' });

test('a release with every page signed off by the practitioner builds, names the reviewer and holds back testimonials', async () => {
  const r = await buildWith(allByDoctor);
  try {
    assert.ok(r.ok, r.output);
    const article = await r.read('knowledge-centre/pcos-guide.html');
    assert.match(article, /Reviewed by<\/strong> <a href="\/dr-thamaraiselvi">Dr\. Thamaraiselvi P<\/a>, BNYS, on 1 December 2026/);
    assert.match(article, /"reviewedBy":\{"@id":"https:\/\/harswellness\.in\/dr-thamaraiselvi#person"\}/);
    const service = await r.read('naturopathy.html');
    assert.match(service, /class="review-line">Reviewed by <a href="\/dr-thamaraiselvi">Dr\. Thamaraiselvi P<\/a>, BNYS, DCC · Last reviewed 1 December 2026/);
    assert.match(await r.read('_redirects'), /^\/testimonials \/about 302$/m);
    assert.doesNotMatch(await r.read('index.html'), /review-note|review-banner/);
  } finally { await r.cleanup(); }
});

test('nothing ships while pages await sign-off (plain build)', async () => {
  const r = await buildWith(() => null, []);
  try {
    assert.equal(r.ok, false);
    assert.match(r.output, /Release blocked: \d+ page\(s\) await sign-off/);
  } finally { await r.cleanup(); }
});

test('home, contact and privacy are required in every release', async () => {
  const r = await buildWith((id) => (['home', 'contact', 'privacy'].includes(id) ? null : allByDoctor(id)));
  try {
    assert.equal(r.ok, false);
    assert.match(r.output, /required page\(s\) not approved: home, contact, privacy/);
  } finally { await r.cleanup(); }
});

test('a clinical page approved by anyone other than the practitioner is refused', async () => {
  const r = await buildWith((id) => (id === 'naturopathy' ? { status: 'approved', by: 'Clinic owner', on: '2026-12-01' } : allByDoctor(id)));
  try {
    assert.equal(r.ok, false);
    assert.match(r.output, /naturopathy: clinical page approved by "Clinic owner"; only Dr\. Thamaraiselvi P can sign off clinical content/);
  } finally { await r.cleanup(); }
});

test('a simulated "DRY RUN" approval can never be released', async () => {
  const r = await buildWith((id) => (id === 'faq' ? { status: 'approved', by: 'DRY RUN', on: '2026-12-01' } : allByDoctor(id)));
  try {
    assert.equal(r.ok, false);
    assert.match(r.output, /faq: simulated "DRY RUN" approval/);
  } finally { await r.cleanup(); }
});

test('approval dates must be real and not in the future', async () => {
  const r = await buildWith((id) => (id === 'yoga' ? { status: 'approved', by: DOCTOR, on: '2999-01-01' } : allByDoctor(id)));
  try {
    assert.equal(r.ok, false);
    assert.match(r.output, /yoga: approval date "2999-01-01" must be a real date/);
  } finally { await r.cleanup(); }
});

test('testimonials cannot be released without recorded patient consent', async () => {
  const r = await buildWith((id) => ({ status: 'approved', by: DOCTOR, on: '2026-12-01' }));
  try {
    assert.equal(r.ok, false);
    assert.match(r.output, /No testimonial has recorded consent/);
  } finally { await r.cleanup(); }
});

test('on Cloudflare Pages only the production branch gets a production build; branch previews are noindex and never load analytics', async () => {
  const branch = await buildWith(allByDoctor, ['--exclude-pending'], { CF_PAGES: '1', CF_PAGES_BRANCH: 'redesign/premium-2026' });
  const main = await buildWith(allByDoctor, ['--exclude-pending'], { CF_PAGES: '1', CF_PAGES_BRANCH: 'main' });
  try {
    assert.ok(branch.ok, branch.output);
    assert.match(branch.output, /built as a preview \(noindex, no analytics\)/);
    const home = await branch.read('index.html');
    assert.match(home, /<meta name="robots" content="noindex, nofollow">/);
    assert.doesNotMatch(home, /data-ga4=/, 'a branch preview must not carry the GA measurement ID');
    assert.doesNotMatch(await branch.read('_headers'), /googletagmanager/, 'a branch preview CSP must not allow GA');
    assert.match(await branch.read('robots.txt'), /Disallow: \//);

    assert.ok(main.ok, main.output);
    const live = await main.read('index.html');
    assert.match(live, /<meta name="robots" content="index, follow/);
    assert.match(live, /data-ga4="G-/);
    assert.match(await main.read('_headers'), /googletagmanager/);
  } finally {
    await branch.cleanup();
    await main.cleanup();
  }
});

for (const [name, dash] of [['em dash', '\u2014'], ['en dash', '\u2013']]) {
  test(`an ${name} anywhere in the published site fails the build (house style)`, async () => {
    const r = await buildWith(allByDoctor, undefined, {}, async (tmp) => {
      const page = path.join(tmp, 'src/pages/privacy.mjs');
      const before = await readFile(page, 'utf8');
      const after = before.replace("title: 'Privacy notice'", `title: 'Privacy notice ${dash} test'`);
      assert.notEqual(after, before, 'test setup: the Privacy page heading was not found');
      await writeFile(page, after);
    });
    try {
      assert.equal(r.ok, false);
      assert.match(r.output, new RegExp(`privacy\\.html: ${name} found`));
    } finally { await r.cleanup(); }
  });
}
