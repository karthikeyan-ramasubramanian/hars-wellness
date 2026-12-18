#!/usr/bin/env node
/**
 * Screenshot + runtime diagnostics capture.
 *
 * Usage:
 *   node scripts/capture.mjs --base https://harswellness.in --out ../docs/evidence/baseline \
 *        --pages /,/contact --widths 360,390,430,768,1024,1440,1920 [--full] [--block-third-party]
 *
 * For every page × width it saves a viewport screenshot (and optionally a full-page one)
 * and records console errors, failed requests, transfer bytes and request counts in
 * <out>/diagnostics.json. Uses the system Chrome (CHROME_PATH or /usr/bin/google-chrome).
 */
import puppeteer from 'puppeteer-core';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, arr) => {
    if (cur.startsWith('--')) {
      const next = arr[i + 1];
      acc.push([cur.slice(2), next && !next.startsWith('--') ? next : true]);
    }
    return acc;
  }, [])
);

const base = String(args.base || 'http://localhost:8788').replace(/\/$/, '');
const out = path.resolve(String(args.out || './captures'));
const pages = String(args.pages || '/').split(',');
const widths = String(args.widths || '390,1440').split(',').map(Number);
const full = Boolean(args.full);
const blockThirdParty = Boolean(args['block-third-party']);
const heights = { 360: 780, 390: 844, 430: 932, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };

await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--hide-scrollbars', '--font-render-hinting=none'],
});

const report = [];
for (const p of pages) {
  for (const w of widths) {
    const page = await browser.newPage();
    const mobile = w < 768;
    await page.setViewport({ width: w, height: heights[w] || 900, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    const consoleErrors = [];
    const failed = [];
    let bytes = 0;
    let requests = 0;
    const thirdPartyHosts = new Set();
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) consoleErrors.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${String(e.message || e).slice(0, 300)}`));
    page.on('requestfailed', (r) => failed.push(`${r.failure()?.errorText} ${r.url().slice(0, 160)}`));
    if (blockThirdParty) {
      await page.setRequestInterception(true);
      page.on('request', (r) => {
        const u = new URL(r.url());
        if (u.origin !== new URL(base).origin && !u.protocol.startsWith('data')) return r.abort();
        r.continue();
      });
    }
    const cdp = await page.createCDPSession();
    await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; requests += 1; });
    cdp.on('Network.requestWillBeSent', (e) => {
      try { const h = new URL(e.request.url).host; if (h && !base.includes(h)) thirdPartyHosts.add(h); } catch {}
    });
    const url = base + p;
    let status = null;
    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
      status = resp?.status() ?? null;
    } catch (e) {
      consoleErrors.push(`navigation: ${e.message}`);
    }
    // Trigger lazy content / scroll animations, then return to top.
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 400));
    });
    const metrics = await page.evaluate(() => ({
      docWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      height: document.documentElement.scrollHeight,
      title: document.title,
      h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim().replace(/\s+/g, ' ')),
    }));
    const slug = (p === '/' ? 'home' : p.replace(/^\//, '').replace(/[\/#?]+/g, '_')) || 'home';
    const file = `${slug}-${w}.png`;
    await page.screenshot({ path: path.join(out, file) });
    if (full) await page.screenshot({ path: path.join(out, `${slug}-${w}-full.png`), fullPage: true });
    report.push({
      url, width: w, status, file,
      horizontalOverflow: metrics.docWidth > metrics.viewport, ...metrics,
      transferKB: Math.round(bytes / 1024), requests,
      thirdPartyHosts: [...thirdPartyHosts].sort(),
      consoleErrors, failed,
    });
    await page.close();
    process.stdout.write(`captured ${url} @${w} (${status})\n`);
  }
}
await browser.close();
// Merge with earlier runs into the same folder (keyed by url + width) instead of overwriting them.
const diagFile = path.join(out, 'diagnostics.json');
let previous = [];
try { previous = JSON.parse(await readFile(diagFile, 'utf8')).report || []; } catch {}
const merged = new Map(previous.map((r) => [`${r.url}@${r.width}`, r]));
for (const r of report) merged.set(`${r.url}@${r.width}`, r);
await writeFile(diagFile, JSON.stringify({ base, capturedAt: new Date().toISOString(), report: [...merged.values()] }, null, 2));
console.log(`saved ${report.length} captures to ${out}`);
