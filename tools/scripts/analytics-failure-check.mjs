/**
 * Proves that analytics can never stop an enquiry (brief: "Ensure analytics failures never prevent contact form
 * submission"). Runs against a PRODUCTION-mode build (GA4 enabled) served by `wrangler pages dev` with delivery
 * pointed at the local signed test sink (tools/scripts/webhook-sink.mjs).
 *
 *   node scripts/analytics-failure-check.mjs --base http://127.0.0.1:8790 [--sink http://127.0.0.1:8799] [--out file]
 *
 * Scenarios, each submitted from a fresh page with fake test data:
 *   1. every analytics request fails (first-party /api/event and all Google hosts aborted)
 *   2. site.js (which owns analytics) fails to load at all
 *   3. the analytics functions throw on every call
 * Pass = the visitor sees the confirmed-success state with a reference, the sink holds exactly one signed delivery
 * for that reference, no uncaught script error occurs, and (when site.js loads) the mobile menu still opens. No GA hit ever leaves the machine: Google hosts are aborted in every scenario.
 */
import puppeteer from 'puppeteer-core';
import { writeFile } from 'node:fs/promises';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, all) => {
  if (cur.startsWith('--')) { const next = all[i + 1]; acc.push([cur.slice(2), next && !next.startsWith('--') ? next : true]); }
  return acc;
}, []));
const BASE = String(args.base || 'http://127.0.0.1:8790').replace(/\/$/, '');
const SINK = String(args.sink || 'http://127.0.0.1:8799');
const GOOGLE = /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|google\.com)$/;

let seq = Math.floor(Math.random() * 9000);
const nextPhone = () => `98765 ${String(10000 + ((seq += 1) % 90000)).slice(-5)}`;
const nextIp = () => `198.18.200.${(seq % 250) + 1}`;
const deliveries = async () => (await (await fetch(`${SINK}/__deliveries`)).json());

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const results = [];

async function scenario(title, { block, init, siteScript = true }) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': nextIp() });
  if (init) await page.evaluateOnNewDocument(init);
  const aborted = { google: 0, firstParty: 0, script: 0 };
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (GOOGLE.test(url.hostname)) { aborted.google += 1; return req.abort(); }
    if (url.origin !== BASE) return req.abort();
    if (block?.(url)) { if (url.pathname === '/api/event') aborted.firstParty += 1; else aborted.script += 1; return req.abort(); }
    return req.continue();
  });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message || e)));
  const phone = nextPhone();
  let ok = false; let ref = null; let detail = ''; let menuOpens = null;
  try {
    await page.goto(`${BASE}/contact`, { waitUntil: 'networkidle0' });
    // The rest of the site must keep working too: the mobile menu is set up after analytics in site.js.
    if (siteScript) {
      await page.click('.menu-toggle');
      menuOpens = (await page.$eval('.menu-toggle', (el) => el.getAttribute('aria-expanded'))) === 'true';
      await page.keyboard.press('Escape');
    }
    await page.type('#enq-name', 'QA Test Person');
    await page.type('#enq-phone', phone);
    await page.select('#enq-topic', 'other');
    await page.click('label.choice:has(input[value="any"]) span');
    await page.type('#enq-note', 'Automated analytics-failure test, please ignore');
    await page.click('#enq-consent');
    await new Promise((r) => setTimeout(r, 2500)); // the server refuses forms completed faster than a person can type
    await page.$eval('#enquiry-form button[type="submit"]', (el) => el.scrollIntoView({ block: 'center' }));
    await page.click('#enquiry-form button[type="submit"]');
    await page.waitForSelector('[data-success-heading]', { timeout: 15000 });
    ref = await page.$eval('[data-ref]', (el) => el.textContent.trim());
    const atClinic = (await deliveries()).filter((d) => d.payload?.ref === ref && d.verified && !d.duplicate);
    ok = /^HW-[A-Z0-9]{6}$/.test(ref) && atClinic.length === 1 && (!siteScript || menuOpens === true) && pageErrors.length === 0;
    detail = `reference ${ref}; signed deliveries at the test inbox for it: ${atClinic.length}${siteScript ? `; mobile menu opens: ${menuOpens}` : ''}; uncaught page errors: ${pageErrors.length}`;
  } catch (e) {
    detail = `no success state: ${e.message}`;
  }
  results.push({ title, pass: ok, detail, menuOpens, aborted, pageErrors });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${title} — ${detail} | aborted: google ${aborted.google}, /api/event ${aborted.firstParty}, scripts ${aborted.script}${pageErrors.length ? ` | page errors: ${pageErrors.length}` : ''}`);
  await page.close();
}

await scenario('every analytics request fails (Google and /api/event unreachable)', {
  block: (url) => url.pathname === '/api/event',
  // Interact first so the deferred GA loader actually tries to fetch gtag.js.
  init: () => { window.addEventListener('DOMContentLoaded', () => window.dispatchEvent(new Event('scroll'))); },
});
await scenario('site.js (navigation + analytics) fails to load', {
  block: (url) => /^\/assets\/js\/site\.[0-9a-f]+\.js$/.test(url.pathname),
  siteScript: false,
});
await scenario('analytics functions throw on every call', {
  init: () => {
    const boom = () => { throw new Error('simulated analytics crash'); };
    for (const name of ['hwTrack', 'gtag']) Object.defineProperty(window, name, { configurable: true, get: () => boom, set: () => {} });
  },
});

await browser.close();
const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} scenarios passed`);
if (args.out) await writeFile(String(args.out), JSON.stringify({ base: 'local-production-simulation', ranAt: new Date().toISOString(), results }, null, 1));
process.exit(passed === results.length ? 0 : 1);
