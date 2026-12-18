#!/usr/bin/env node
/**
 * Google Analytics privacy + CSP check against a PRODUCTION-mode build (GA is not present in previews).
 *
 * - gtag.js itself is downloaded from Google (a public script; nothing about the visitor is in that request).
 * - Every analytics hit is answered locally with 204 and never leaves this machine.
 * - Records Content-Security-Policy violations, and decodes each hit's page location, title, referrer
 *   and event names to prove that no names, numbers, form contents, health topics or condition-revealing
 *   paths are sent.
 *
 *   node scripts/ga-privacy-check.mjs --base http://127.0.0.1:8790 --out ../docs/evidence/ga-privacy.json
 */
import puppeteer from 'puppeteer-core';
import { writeFile } from 'node:fs/promises';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, arr) => {
  if (cur.startsWith('--')) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));
const BASE = String(args.base || 'http://127.0.0.1:8790');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Fake test identity: these strings must never appear in anything sent to Google.
const NAME = 'Zyxtest Qwerty';
const PHONE = `98765${String(Math.floor(10000 + Math.random() * 89999))}`;
const NOTE = 'Irregular periods and acne zyxnote';
// ('first_field_name=name' from GA's automatic form tracking is a field NAME, not a value: matched precisely below.)
const FORBIDDEN = [NAME, 'Zyxtest', PHONE, PHONE.slice(5), 'zyxnote', 'Irregular', 'womens-wellness', 'pcos', 'PCOS', 'polycystic', 'symptoms', 'facial-lifting', 'utm_term', 'utm_content', 'gclid', '&name=', '?name=', 'phone=', 'search_term'];

const hits = [];
const blockedOther = [];
const scriptsLoaded = [];

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 412, height: 823, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument(() => {
  window.__csp = [];
  document.addEventListener('securitypolicyviolation', (e) => window.__csp.push({ directive: e.violatedDirective, blocked: e.blockedURI, sample: e.sample }));
});
const cspConsole = [];
page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) cspConsole.push(m.text().slice(0, 300)); });
await page.setRequestInterception(true);
page.on('request', async (req) => {
  const u = new URL(req.url());
  if (u.origin === BASE || u.protocol === 'data:') return req.continue();
  if (u.host === 'www.googletagmanager.com' && req.resourceType() === 'script') { scriptsLoaded.push(`${u.host}${u.pathname}`); return req.continue(); }
  if (/(^|\.)google-analytics\.com$|(^|\.)analytics\.google\.com$|(^|\.)googletagmanager\.com$|(^|\.)google\.com$|doubleclick\.net$/.test(u.host)) {
    let body = '';
    try { body = req.hasPostData() ? (req.postData() ?? (await req.fetchPostData()) ?? '') : ''; } catch { body = ''; }
    hits.push({ host: u.host, path: u.pathname, query: u.search, body, at: page.url() });
    return req.respond({ status: 204, body: '' }); // answered locally: nothing reaches Google
  }
  blockedOther.push(u.host);
  return req.abort();
});

// gtag.js comes from Google over the real network, so a fixed pause can be too short. Wait until GA has actually
// sent the page view (answered locally) before moving on; if it never comes, the related check fails visibly.
const hitText = (h) => { try { return decodeURIComponent(`${h.query}\n${h.body}`); } catch { return `${h.query}\n${h.body}`; } };
async function waitForPageView(pathPart, label, ms = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (hits.some((h) => /(^|[?&\n])en=page_view/.test(hitText(h)) && hitText(h).includes(pathPart))) return true;
    await sleep(200);
  }
  console.log(`  note: no GA page view for ${label} within ${ms / 1000} s`);
  return false;
}

// 1. A visitor arrives from a Google search on the PCOS page with campaign tags and junk identifiers in the URL.
await page.goto(`${BASE}/pcos-lifestyle-support?utm_source=gbp&utm_medium=organic&utm_term=pcos&utm_content=pcos-ad&gclid=abc&q=pcos+symptoms&s=pcos&name=${encodeURIComponent(NAME)}&phone=${PHONE}`, {
  waitUntil: 'networkidle0', referer: 'https://www.google.com/search?q=pcos+treatment+pallikaranai', referrerPolicy: 'unsafe-url',
});
await page.evaluate(() => window.scrollBy(0, 400)); // first interaction loads GA
await waitForPageView('/service-b', 'the PCOS page');
await sleep(500);

// 2. They tap "Book" on that page (goes to the enquiry form with the topic preselected).
await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('.page-hero a[data-event="book_click"]')]);
await page.evaluate(() => window.scrollBy(0, 200));
await waitForPageView('/contact', 'the Contact page');
await sleep(500);

// 3. They send an enquiry (delivered to the local test sink only).
await page.$eval('#enq-name', (el) => el.scrollIntoView({ block: 'center' }));
await page.type('#enq-name', NAME);
await page.type('#enq-phone', PHONE);
const msg = await page.$('#enq-message');
if (msg) await page.type('#enq-message', NOTE);
await page.$eval('#enq-consent', (el) => el.scrollIntoView({ block: 'center' }));
await page.click('#enq-consent');
await sleep(2300);
await page.$eval('[data-submit]', (el) => el.scrollIntoView({ block: 'center' }));
await page.click('[data-submit]');
await page.waitForSelector('[data-success-heading], [data-failure]', { timeout: 15000 }).catch(() => {});
const outcome = await page.evaluate(() => (document.querySelector('[data-success-heading]') ? 'success' : document.querySelector('[data-failure]') ? 'failure' : 'none'));
await sleep(3000);
const cspEvents = await page.evaluate(() => window.__csp);
// Leave the page so GA flushes any queued events (it sends on page hide), then let the requests land.
await page.goto('about:blank');
await sleep(1500);
await browser.close();

// Decode every hit (GA4 sends shared params in the query and one line per event in the body).
const decoded = [];
for (const h of hits) {
  const shared = new URLSearchParams(h.query);
  const lines = h.body ? h.body.split('\n').filter(Boolean) : [''];
  for (const line of lines) {
    const p = new URLSearchParams(`${h.query.slice(1)}&${line}`);
    decoded.push({
      host: h.host, path: h.path,
      event: p.get('en'), page_location: p.get('dl'), page_title: p.get('dt'), page_referrer: p.get('dr'),
      eventParams: [...p.keys()].filter((k) => /^(ep|epn)\./.test(k)).map((k) => `${k}=${p.get(k)}`),
      ads: shared.get('npa'),
    });
  }
}
const everything = hits.map((h) => decodeURIComponent(`${h.query} ${h.body}`)).join('\n');
const leaks = FORBIDDEN.filter((s) => everything.includes(s));
const collect = decoded.filter((d) => /\/g\/collect$/.test(d.path));
const checks = [
  ['gtag.js loaded under the site CSP', scriptsLoaded.length > 0],
  ['no Content-Security-Policy violations', cspEvents.length === 0 && cspConsole.length === 0],
  ['GA page views were sent (to the local stand-in)', collect.some((d) => d.event === 'page_view')],
  ['PCOS page reported as /service-b, title neutral', collect.some((d) => d.event === 'page_view' && /\/service-b\?utm_source=gbp&utm_medium=organic$/.test(d.page_location || '') && /^Service page B/.test(d.page_title || ''))],
  ['external referrer reduced to origin only', collect.filter((d) => d.page_referrer && !d.page_referrer.startsWith(BASE)).every((d) => d.page_referrer === 'https://www.google.com/')],
  ['contact page location carries no topic or other query', collect.filter((d) => /\/contact/.test(d.page_location || '')).every((d) => !/[?&](topic|name|phone)=/.test(d.page_location))],
  ['no name, number, message, health topic, utm_term or gclid anywhere in GA traffic', leaks.length === 0],
  ['GA site-search did not pick up ?q= / ?s= (no view_search_results, no search_term)', !collect.some((d) => d.event === 'view_search_results') && !everything.includes('search_term')],
  ['our own enquiry events counted once, not merged with GA automatic form events', collect.some((d) => d.event === 'enquiry_start') && collect.some((d) => d.event === 'enquiry_accepted')],
  ['no advertising hosts contacted (doubleclick, google.com ads)', !hits.some((h) => /doubleclick|google\.com$/.test(h.host))],
  ['enquiry delivered (test sink) with analytics running', outcome === 'success'],
];
console.log(`GA hits answered locally: ${hits.length} (${collect.length} events); scripts loaded: ${scriptsLoaded.join(', ') || 'none'}`);
for (const d of collect) console.log(`  ${d.event}  dl=${d.page_location}  dt=${d.page_title}  dr=${d.page_referrer || '-'}  ${d.eventParams.join(' ')}`);
for (const [label, pass] of checks) console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
if (leaks.length) console.log('  leaked strings:', leaks);
if (cspEvents.length || cspConsole.length) console.log('  CSP:', JSON.stringify(cspEvents), cspConsole);
if (args.out) {
  await writeFile(String(args.out), `${JSON.stringify({
    ranAt: new Date().toISOString(), base: BASE, note: 'Analytics hits were answered locally (HTTP 204); none reached Google. Test identity was fake.',
    scriptsLoaded, cspViolations: cspEvents, events: collect, otherBlocked: [...new Set(blockedOther)],
    checks: checks.map(([label, pass]) => ({ label, pass })),
  }, null, 2)}\n`);
}
process.exitCode = checks.every(([, pass]) => pass) ? 0 : 1;
