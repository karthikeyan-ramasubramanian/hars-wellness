#!/usr/bin/env node
/**
 * End-to-end test of the appointment request form in a real browser, against the local Cloudflare Pages
 * runtime (`npm run dev`, port 8788) and the signed webhook sink (port 8799).
 *
 *   node scripts/e2e-enquiry.mjs --out ../docs/evidence/form-e2e.json
 *
 * Uses obviously fake test data. Third-party requests are blocked so nothing leaves the machine.
 */
import puppeteer from 'puppeteer-core';
import { writeFile } from 'node:fs/promises';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, cur, i, arr) => {
  if (cur.startsWith('--')) acc.push([cur.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return acc;
}, []));
const BASE = String(args.base || 'http://127.0.0.1:8788');
const SINK = String(args.sink || 'http://127.0.0.1:8799');
const OUT = args.out ? String(args.out) : null;

const TEST_NAME = 'QA Test Person';
const TEST_NOTE = 'Automated test, please ignore';
// Fresh fake numbers and connection addresses on every run, so duplicate checks from an earlier run never interfere.
let phoneSeq = Math.floor(Math.random() * 9000);
const nextPhone = () => `98765 ${String(10000 + ((phoneSeq += 1) % 90000)).slice(-5)}`;
let ipSeq = Math.floor(Math.random() * 200);
const nextIp = () => `198.18.${Math.floor(ipSeq / 250)}.${((ipSeq += 1) % 250) + 1}`;

const results = [];
const allEventPayloads = [];
let unreadableBeacons = 0;
function record(name, checks, extra = {}) {
  const pass = checks.every(([, ok]) => ok);
  results.push({ scenario: name, pass, checks: checks.map(([label, ok]) => ({ check: label, pass: Boolean(ok) })), ...extra });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`);
  for (const [label, ok] of checks) if (!ok) console.log(`        ✗ ${label}`);
}

const sink = async (path, body) => {
  const res = await fetch(`${SINK}${path}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  return res.json();
};
const deliveriesFor = async (ref) => (await sink('/__deliveries')).filter((d) => d.payload && d.payload.ref === ref);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});

async function openContact({ js = true, ip = nextIp(), path = '/contact' } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.setJavaScriptEnabled(js);
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': ip });
  const net = { enquiryPosts: 0, eventPayloads: [], blocked: [] };
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const url = new URL(req.url());
    if (url.origin !== BASE) { net.blocked.push(url.host); req.abort(); return; }
    if (url.pathname === '/api/enquiry' && req.method() === 'POST') net.enquiryPosts += 1;
    if (url.pathname === '/api/event') {
      // Beacon bodies are Blobs: read them through the protocol, not postData().
      let p = req.postData();
      if (p === undefined && req.hasPostData()) p = await req.fetchPostData().catch(() => undefined);
      // A beacon sent as the page closes can finish before its body is readable: count it, do not guess.
      if (!p) { unreadableBeacons += 1; } else { net.eventPayloads.push(p); allEventPayloads.push(p); }
    }
    req.continue();
  });
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' });
  return { page, net, ip };
}

async function fill(page, { name = TEST_NAME, phone, topic = 'consultation', callback = 'evening', note = TEST_NOTE, consent = true } = {}) {
  await page.type('#enq-name', name);
  await page.type('#enq-phone', phone);
  if (topic) await page.select('#enq-topic', topic);
  await page.click(`label.choice:has(input[value="${callback}"]) span`);
  if (note) await page.type('#enq-note', note);
  if (consent) await page.click('#enq-consent');
}

// Scroll a control to the middle of the screen first, as a person would (the fixed action bar covers the bottom edge).
const tap = async (page, sel) => { await page.$eval(sel, (el) => el.scrollIntoView({ block: 'center' })); await page.click(sel); };
const text = (page, sel) => page.$eval(sel, (el) => el.textContent.trim()).catch(() => null);
const activeMatches = (page, sel) => page.evaluate((s) => document.activeElement === document.querySelector(s), sel);

try {
  /* 1. Empty submission */
  {
    const { page, net } = await openContact();
    await page.click('[data-submit]');
    await page.waitForSelector('[data-error-summary]:not([hidden])', { timeout: 5000 });
    const items = await page.$$eval('[data-error-list] li', (lis) => lis.map((li) => li.textContent.trim()));
    const invalid = await page.$$eval('[aria-invalid="true"]', (els) => els.map((e) => e.id));
    record('Empty submission shows an accessible error summary and sends nothing', [
      ['error summary lists name, phone and consent', items.length === 3],
      ['focus moves to the error summary', await activeMatches(page, '[data-error-summary]')],
      ['fields are marked aria-invalid', ['enq-name', 'enq-phone', 'enq-consent'].every((id) => invalid.includes(id))],
      ['inline message starts with a hidden "Error:" prefix', (await text(page, '#enq-phone-error'))?.startsWith('Error:')],
      ['no request sent to the server', net.enquiryPosts === 0],
    ], { messages: items });
    // Fixing a field clears its message.
    await page.type('#enq-name', TEST_NAME);
    const cleared = (await text(page, '#enq-name-error')) === '';
    record('Fixing a field clears its error message straight away', [['name error cleared after typing', cleared]]);
    await page.close();
  }

  /* 2. Valid request with a double tap */
  let firstRef = null;
  {
    const { page, net } = await openContact();
    const phone = nextPhone();
    await fill(page, { phone });
    await sleep(2300);
    await page.click('[data-submit]');
    await page.click('[data-submit]').catch(() => {}); // impatient second tap
    await page.waitForSelector('[data-success-heading]', { timeout: 15000 });
    firstRef = await text(page, '[data-ref]');
    await sleep(300);
    const delivered = await deliveriesFor(firstRef);
    const events = net.eventPayloads.map((p) => { try { return JSON.parse(p).e; } catch { return p; } });
    record('Valid request: success only after confirmed delivery, exactly one message at the clinic', [
      ['success heading "Request received" shown', (await text(page, '[data-success-heading]')) === 'Request received'],
      ['states the appointment is not yet confirmed', (await page.content()).includes('Your appointment is not yet confirmed.')],
      ['focus moves to the success heading', await activeMatches(page, '[data-success-heading]')],
      ['a reference is shown', /^HW-[A-Z0-9]{6}$/.test(firstRef || '')],
      ['double tap sent only one request', net.enquiryPosts === 1],
      ['exactly one delivery at the sink for this reference', delivered.filter((d) => !d.duplicate).length === 1],
      ['delivery signature verified', delivered.every((d) => d.verified)],
      ['delivered details match the form', delivered[0]?.payload.name === TEST_NAME && delivered[0]?.payload.phone === `+91${phone.replace(/\s/g, '')}`],
      ['enquiry_start and enquiry_accepted were counted', events.includes('enquiry_start') && events.includes('enquiry_accepted')],
    ], { ref: firstRef });
    await page.close();
  }

  /* 3. Provider failure, then retry */
  {
    await sink('/__mode', { mode: 'fail' });
    const { page, net } = await openContact();
    await fill(page, { phone: nextPhone() });
    await sleep(2300);
    await page.click('[data-submit]');
    await page.waitForSelector('[data-failure]', { timeout: 15000 });
    const title = await text(page, '[data-failure-title]');
    const message = await text(page, '[data-failure-message]');
    const keptName = await page.$eval('#enq-name', (el) => el.value);
    const focused = await activeMatches(page, '[data-failure]');
    const offersPhone = await page.$eval('[data-failure]', (el) => Boolean(el.querySelector('a[href^="tel:"]')) && Boolean(el.querySelector('a[href^="https://wa.me/"]')));
    await sink('/__mode', { mode: 'ok' });
    await page.click('[data-submit]');
    await page.waitForSelector('[data-success-heading]', { timeout: 15000 });
    const ref = await text(page, '[data-ref]');
    const delivered = await deliveriesFor(ref);
    record('Provider failure: honest error with phone and WhatsApp, details kept, retry succeeds once', [
      ['failure title is "Your request was not sent."', title === 'Your request was not sent.'],
      ['explains the problem', message === 'Something went wrong on our side.'],
      ['entered details are kept', keptName === TEST_NAME],
      ['focus moves to the error', focused],
      ['offers call and WhatsApp links', offersPhone],
      ['retry shows success', /^HW-/.test(ref || '')],
      ['exactly one delivery after the retry', delivered.filter((d) => !d.duplicate).length === 1],
      ['two requests in total (failed + retry)', net.enquiryPosts === 2],
    ], { ref });
    await page.close();
  }

  /* 4. Provider timeout (uncertain), then retry */
  {
    await sink('/__mode', { mode: 'slow', delay: 10000 });
    const { page } = await openContact();
    await fill(page, { phone: nextPhone() });
    await sleep(2300);
    const t0 = Date.now();
    await page.click('[data-submit]');
    await page.waitForSelector('[data-failure]', { timeout: 20000 });
    const waited = Date.now() - t0;
    const title = await text(page, '[data-failure-title]');
    await sink('/__mode', { mode: 'ok' });
    await sleep(3500); // let the slow sink finish recording the first attempt
    await page.click('[data-submit]');
    await page.waitForSelector('[data-success-heading]', { timeout: 15000 });
    const ref = await text(page, '[data-ref]');
    await sleep(300);
    const delivered = await deliveriesFor(ref);
    record('Provider timeout: "could not confirm" (not "not sent"), and the retry cannot create a duplicate', [
      ['visitor told the request could not be confirmed', title === 'We could not confirm that your request was sent.'],
      ['server gave up within about 8 seconds', waited < 12000],
      ['the first attempt did reach the sink (so "not sent" would have been false)', delivered.length >= 1],
      ['retry used the same reference and was not delivered twice', delivered.filter((d) => !d.duplicate).length === 1],
    ], { ref, secondsWaited: Math.round(waited / 1000) });
    await page.close();
  }

  /* 5. Offline */
  {
    const { page, net } = await openContact();
    await fill(page, { phone: nextPhone() });
    await sleep(2300);
    await page.setOfflineMode(true);
    await page.click('[data-submit]');
    await page.waitForSelector('[data-failure]', { timeout: 5000 });
    const title = await text(page, '[data-failure-title]');
    const postsWhileOffline = net.enquiryPosts;
    await page.setOfflineMode(false);
    await page.click('[data-submit]');
    await page.waitForSelector('[data-success-heading]', { timeout: 15000 });
    record('Offline: clear message, nothing lost, works once back online', [
      ['offline message shown', title === 'You seem to be offline.'],
      ['no request attempted while offline', postsWhileOffline === 0],
      ['succeeds after reconnecting', Boolean(await text(page, '[data-ref]'))],
    ]);
    await page.close();
  }

  /* 6. Rate limit */
  {
    const ip = nextIp();
    for (let i = 0; i < 5; i += 1) {
      await fetch(`${BASE}/api/enquiry`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: BASE, 'cf-connecting-ip': ip },
        body: JSON.stringify({ name: TEST_NAME, phone: nextPhone(), consent: 'yes', note: `seed ${i}` }),
      });
    }
    const { page } = await openContact({ ip });
    await fill(page, { phone: nextPhone() });
    await sleep(2300);
    await page.click('[data-submit]');
    await page.waitForSelector('[data-failure]', { timeout: 10000 });
    const message = await text(page, '[data-failure-message]');
    record('Rate limit: a friendly explanation instead of silent failure', [
      ['explains the limit and suggests waiting', /Please wait a few minutes/.test(message || '')],
    ]);
    await page.close();
  }

  /* 7. No JavaScript: success */
  {
    const { page } = await openContact({ js: false });
    const phone = nextPhone();
    await page.type('#enq-name', TEST_NAME);
    await page.type('#enq-phone', phone);
    await tap(page, '#enq-consent');
    await page.$eval('[data-submit]', (el) => el.scrollIntoView({ block: 'center' }));
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('[data-submit]')]);
    const url = page.url();
    const h1 = await text(page, 'h1');
    await sleep(300);
    const delivered = (await sink('/__deliveries')).filter((d) => d.payload && d.payload.phone === `+91${phone.replace(/\s/g, '')}`);
    record('Without JavaScript: the form still works and confirms honestly', [
      ['lands on /enquiry-received', url.endsWith('/enquiry-received')],
      ['heading is "Request received"', h1 === 'Request received'],
      ['exactly one delivery at the sink', delivered.length === 1],
    ]);
    await page.close();
  }

  /* 8. No JavaScript: invalid number caught by the server */
  {
    const { page } = await openContact({ js: false });
    await page.type('#enq-name', TEST_NAME);
    await page.type('#enq-phone', '11111 11111');
    await tap(page, '#enq-consent');
    await page.$eval('[data-submit]', (el) => el.scrollIntoView({ block: 'center' }));
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle0' }), page.click('[data-submit]')]);
    record('Without JavaScript: an invalid number leads to an honest "not sent" page', [
      ['lands on /enquiry-problem', page.url().endsWith('/enquiry-problem')],
      ['heading says the request was not sent', (await text(page, 'h1')) === 'Your request was not sent'],
    ]);
    await page.close();
  }

  /* 9. Book link from a service page: topic preselected, referral category delivered (no URL, no identifiers) */
  {
    const { page } = await openContact({ path: '/contact?topic=yoga#enquiry' });
    const preselected = await page.$eval('#enq-topic', (el) => el.value);
    await page.evaluate(() => sessionStorage.setItem('hw_ref', 'google_business_profile'));
    await fill(page, { phone: nextPhone(), topic: null });
    await sleep(2300);
    await page.click('[data-submit]');
    await page.waitForSelector('[data-success-heading]', { timeout: 15000 });
    const ref = await text(page, '[data-ref]');
    await sleep(300);
    const [d] = await deliveriesFor(ref);
    record('Service page Book link preselects the topic; clinic sees how the visitor found the site', [
      ['topic preselected from ?topic=yoga', preselected === 'yoga'],
      ['delivered topic is "Yoga"', d?.payload.topic === 'Yoga'],
      ['delivered "found via" is a coarse category only', d?.payload.found_via === 'Google Business Profile / Maps'],
    ], { ref });
    await page.close();
  }

  /* 10. Analytics never receives form contents */
  {
    const leaked = allEventPayloads.filter((p) => p.includes('QA') || p.includes('Test Person') || /\d{5}\s?\d{5}/.test(p) || p.includes('please ignore'));
    const okPayload = (p) => { try { return Object.keys(JSON.parse(p)).every((k) => ['e', 'g', 'r', 'x'].includes(k)); } catch { return false; } };
    const offending = allEventPayloads.filter((p) => !okPayload(p)).map((p) => (p === '' ? '(empty body)' : p.slice(0, 120)));
    const keysOk = offending.length === 0;
    record('Measurement never receives names, numbers or notes', [
      ['event payloads contain no form contents', leaked.length === 0],
      ['event payloads only carry event, page group, referral and reason', keysOk],
    ], { eventsObserved: allEventPayloads.length, beaconsNotReadable: unreadableBeacons, offending });
  }
} finally {
  await browser.close();
}

const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} scenarios passed`);
if (OUT) {
  await writeFile(OUT, `${JSON.stringify({ ranAt: new Date().toISOString(), base: BASE, runtime: 'wrangler pages dev (workerd) + local signed webhook sink', results }, null, 2)}\n`);
  console.log(`report: ${OUT}`);
}
process.exitCode = passed === results.length ? 0 : 1;
