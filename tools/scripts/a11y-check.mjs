#!/usr/bin/env node
/**
 * Accessibility checks in a real browser:
 *  1. axe-core (WCAG 2.0/2.1/2.2 A + AA rules) on every page at 390 px and 1440 px;
 *  2. keyboard checks: skip link, mobile menu (open, focus, Escape), services disclosure, FAQ accordion,
 *     visible focus indicator.
 *
 *   node scripts/a11y-check.mjs --base http://127.0.0.1:8788 --out ../docs/evidence/a11y.json
 */
import puppeteer from 'puppeteer-core';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, arr) => {
  if (cur.startsWith('--')) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));
const BASE = String(args.base || 'http://127.0.0.1:8788');
const PAGES = String(args.pages || '/,/contact,/about,/dr-thamaraiselvi,/services,/naturopathy,/aesthetic,/manual-facial-lifting,/pcos-lifestyle-support,/yoga,/testimonials,/faq,/knowledge-centre,/knowledge-centre/pcos-guide,/knowledge-centre/manual-facial-lifting-guide,/knowledge-centre/facial-lifting-vs-facial-cupping,/knowledge-centre/face-sculpting-double-chin,/knowledge-centre/facial-massage-after-30,/privacy,/enquiry-received,/enquiry-problem,/does-not-exist').split(',');
const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const block3p = async (page) => {
  // The site's CSP (correctly) refuses injected scripts; bypass it in the test browser only so axe can load.
  await page.setBypassCSP(true);
  await page.setRequestInterception(true);
  page.on('request', (r) => (new URL(r.url()).origin === BASE ? r.continue() : r.abort()));
};

const axeResults = [];
for (const width of [390, 1440]) {
  for (const p of PAGES) {
    const page = await browser.newPage();
    await block3p(page);
    await page.setViewport({ width, height: 900, isMobile: width < 1000, hasTouch: width < 1000 });
    await page.goto(`${BASE}${p}`, { waitUntil: 'networkidle0' });
    // Open every FAQ so hidden answers are checked too.
    await page.$$eval('details', (ds) => ds.forEach((d) => { d.open = true; }));
    await page.addScriptTag({ content: axeSource });
    const res = await page.evaluate(async () => {
      // eslint-disable-next-line no-undef
      const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
      return {
        violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, sample: v.nodes[0] && v.nodes[0].target.join(' ') })),
        incomplete: r.incomplete.length,
        passes: r.passes.length,
      };
    });
    axeResults.push({ page: p, width, ...res });
    await page.close();
  }
}

/* Keyboard checks */
const kb = [];
const record = (check, pass, detail = '') => kb.push({ check, pass: Boolean(pass), detail });
{
  const page = await browser.newPage();
  await block3p(page);
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => ({ cls: document.activeElement.className, text: document.activeElement.textContent.trim() }));
  record('first Tab reaches the skip link', first.cls.includes('skip-link'), first.text);
  const outline = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.outlineWidth}`; });
  record('focused element has a visible outline', !/^none/.test(outline) && !/ 0px$/.test(outline), outline);
  await page.keyboard.press('Enter');
  record('skip link moves focus to main content', await page.evaluate(() => document.activeElement.id === 'main'));

  await page.focus('.menu-toggle');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 300));
  const open = await page.evaluate(() => ({ expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'), inNav: Boolean(document.activeElement.closest('#site-nav')) || document.activeElement.classList.contains('menu-toggle') }));
  record('menu button opens the mobile menu (aria-expanded=true)', open.expanded === 'true');
  record('focus stays with the menu (button or first link)', open.inNav);
  const mainInert = await page.evaluate(() => document.querySelector('main').inert === true);
  record('page content behind the open menu is inert', mainInert);
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 300));
  const closed = await page.evaluate(() => ({ expanded: document.querySelector('.menu-toggle').getAttribute('aria-expanded'), focus: document.activeElement.classList.contains('menu-toggle') }));
  record('Escape closes the menu', closed.expanded === 'false');
  record('focus returns to the menu button after Escape', closed.focus);
  await page.close();
}
{
  const page = await browser.newPage();
  await block3p(page);
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  const toggle = await page.$('.site-nav__sub-toggle');
  if (toggle) {
    await toggle.focus();
    await page.keyboard.press('Enter');
    await new Promise((r) => setTimeout(r, 200));
    const vis = await page.evaluate(() => { const p = document.querySelector('.site-nav__panel'); return p && getComputedStyle(p).display !== 'none'; });
    const exp = await page.evaluate(() => document.querySelector('.site-nav__sub-toggle').getAttribute('aria-expanded'));
    record('desktop Services disclosure opens with Enter', vis && exp === 'true');
    await page.keyboard.press('Escape');
    await new Promise((r) => setTimeout(r, 200));
    record('Escape closes the Services disclosure', await page.evaluate(() => document.querySelector('.site-nav__sub-toggle').getAttribute('aria-expanded') === 'false'));
  } else {
    record('desktop Services disclosure present', false, 'no .site-nav__sub-toggle found');
  }
  await page.goto(`${BASE}/faq`, { waitUntil: 'networkidle0' });
  await page.focus('details.faq summary');
  await page.keyboard.press('Enter');
  record('FAQ question opens with Enter', await page.evaluate(() => document.querySelector('details.faq').open));
  await page.keyboard.press('Space');
  record('FAQ question closes with Space', await page.evaluate(() => !document.querySelector('details.faq').open));
  await page.close();
}
await browser.close();

const violations = axeResults.filter((r) => r.violations.length);
console.log(`axe-core: ${axeResults.length} page/width combinations, ${violations.length} with violations`);
const byRule = {};
for (const r of violations) for (const v of r.violations) (byRule[v.id] ||= { impact: v.impact, help: v.help, pages: [], sample: v.sample }).pages.push(`${r.page}@${r.width}`);
for (const [id, v] of Object.entries(byRule)) console.log(`  ${v.impact}  ${id}: ${v.help} — ${v.pages.length} page(s), e.g. ${v.pages[0]} (${v.sample})`);
console.log('Keyboard:');
for (const k of kb) console.log(`  ${k.pass ? 'PASS' : 'FAIL'}  ${k.check}${k.detail ? ` — ${k.detail}` : ''}`);
if (args.out) await writeFile(String(args.out), `${JSON.stringify({ ranAt: new Date().toISOString(), base: BASE, axeVersion: require('axe-core/package.json').version, axe: axeResults, keyboard: kb }, null, 2)}\n`);
process.exitCode = violations.length || kb.some((k) => !k.pass) ? 1 : 0;
