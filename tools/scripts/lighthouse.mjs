#!/usr/bin/env node
/**
 * Repeatable Lighthouse lab measurements (median of N runs).
 *
 * Usage:
 *   node scripts/lighthouse.mjs --base https://harswellness.in --pages /,/contact,/naturopathy \
 *        --runs 3 --form mobile|desktop --out ../docs/evidence/lighthouse-baseline.json [--label baseline]
 *
 * Lab data only (simulated throttling, Lighthouse defaults). Never present these as field (CrUX) data.
 */
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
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
const pages = String(args.pages || '/').split(',');
const runs = Number(args.runs || 3);
const form = args.form === 'desktop' ? 'desktop' : 'mobile';
const out = path.resolve(String(args.out || `./lighthouse-${form}.json`));
const label = String(args.label || form);

const desktopConfig = {
  extends: 'lighthouse:default',
  settings: {
    formFactor: 'desktop',
    screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
    throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 },
    emulatedUserAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  },
};

const median = (xs) => {
  const s = [...xs].filter((x) => typeof x === 'number').sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const results = [];
for (const p of pages) {
  const runsData = [];
  const invalid = [];
  // Keep going until `runs` valid runs exist (max 3 extra attempts). A run without a performance score is recorded, not averaged.
  for (let attempt = 0; runsData.length < runs && attempt < runs + 3; attempt++) {
    const chrome = await chromeLauncher.launch({
      chromePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
      chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
    });
    try {
      const flags = {
        port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        // Analytics collection endpoints are blocked so lab runs never send hits to the live GA4 property (gtag.js still loads and is measured).
        blockedUrlPatterns: ['*google-analytics.com/*', '*analytics.google.com/*'],
      };
      const rr = await lighthouse(base + p, flags, form === 'desktop' ? desktopConfig : undefined);
      const lhr = rr.lhr;
      const a = lhr.audits;
      if (lhr.categories.performance.score == null) {
        invalid.push({
          attempt: attempt + 1,
          runtimeError: lhr.runtimeError ? `${lhr.runtimeError.code}: ${lhr.runtimeError.message}`.slice(0, 300) : null,
          metricErrors: ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'speed-index']
            .map((id) => (a[id]?.errorMessage ? `${id}: ${a[id].errorMessage}`.slice(0, 300) : null)).filter(Boolean),
          runWarnings: lhr.runWarnings,
        });
        process.stdout.write(`${form} ${p} attempt ${attempt + 1}: NO PERFORMANCE SCORE — ${JSON.stringify(invalid.at(-1)).slice(0, 400)}\n`);
        continue;
      }
      const hosts = [...new Set((a['network-requests']?.details?.items || []).map((it) => { try { return new URL(it.url).host; } catch { return ''; } }))];
      runsData.push({
        thirdPartyHosts: hosts.filter((h) => h && !base.includes(h)),
        performance: Math.round(lhr.categories.performance.score * 100),
        accessibility: Math.round(lhr.categories.accessibility.score * 100),
        bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
        seo: Math.round(lhr.categories.seo.score * 100),
        fcp: a['first-contentful-paint']?.numericValue,
        lcp: a['largest-contentful-paint']?.numericValue,
        tbt: a['total-blocking-time']?.numericValue,
        cls: a['cumulative-layout-shift']?.numericValue,
        si: a['speed-index']?.numericValue,
        transferKB: Math.round((a['total-byte-weight']?.numericValue || 0) / 1024),
        requests: a['network-requests']?.details?.items?.length ?? null,
        lcpElement: a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet?.slice(0, 160) ?? null,
        failedAudits: Object.values(a)
          .filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode === 'binary')
          .map((x) => x.id),
        runWarnings: lhr.runWarnings,
      });
      process.stdout.write(`${form} ${p} run ${runsData.length}: perf ${runsData.at(-1).performance} lcp ${Math.round(runsData.at(-1).lcp)}ms tbt ${Math.round(runsData.at(-1).tbt)}ms\n`);
    } finally {
      await chrome.kill();
    }
  }
  const pick = (k) => median(runsData.map((r) => r[k]));
  results.push({
    page: p,
    median: {
      performance: pick('performance'), accessibility: pick('accessibility'), bestPractices: pick('bestPractices'), seo: pick('seo'),
      fcpMs: Math.round(pick('fcp')), lcpMs: Math.round(pick('lcp')), tbtMs: Math.round(pick('tbt')),
      cls: Number(pick('cls')?.toFixed(3)), speedIndexMs: Math.round(pick('si')), transferKB: pick('transferKB'), requests: pick('requests'),
    },
    runs: runsData,
    invalidRuns: invalid,
  });
}

let existing = {};
try { existing = JSON.parse(await readFile(out, 'utf8')); } catch {}
existing[label] = {
  base, formFactor: form, runsPerPage: runs, measuredAt: new Date().toISOString(),
  lighthouseVersion: (await import('lighthouse/package.json', { with: { type: 'json' } })).default.version,
  conditions: form === 'mobile' ? 'Lighthouse default mobile: simulated slow 4G (150ms RTT, 1.6Mbps), 4x CPU slowdown, Moto G Power viewport' : 'Desktop: 40ms RTT, 10Mbps, no CPU slowdown, 1350x940',
  results,
};
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(existing, null, 2));
console.log(`wrote ${out}`);
for (const r of results) console.log(r.page, JSON.stringify(r.median), r.invalidRuns.length ? `(${r.invalidRuns.length} run(s) without a performance score excluded)` : '');
