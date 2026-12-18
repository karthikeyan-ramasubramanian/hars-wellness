#!/usr/bin/env node
/**
 * Local test sink for enquiry delivery (development and QA only).
 *
 * Receives the signed webhook that functions/api/enquiry.js sends, verifies the HMAC signature and
 * appends each delivery to a JSON Lines file so tests can prove exactly one message arrived.
 *
 *   node tools/scripts/webhook-sink.mjs --port=8799 --secret=<ENQUIRY_WEBHOOK_SECRET> --out=/tmp/sink.jsonl
 *
 * Behaviour can be switched at runtime for failure tests:
 *   POST /__mode  {"mode":"ok"|"fail"|"slow","delay":12000}
 *   GET  /__deliveries   → recorded deliveries
 *   POST /__reset        → clears the record
 */
import http from 'node:http';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { appendFileSync, writeFileSync, readFileSync, existsSync } from 'node:fs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const PORT = Number(args.port || 8799);
const SECRET = args.secret || process.env.ENQUIRY_WEBHOOK_SECRET || '';
const OUT = args.out || 'webhook-sink.jsonl';
let mode = args.mode || 'ok';
let delay = Number(args.delay || 12000);

if (!SECRET) {
  console.error('A --secret is required (the same value as ENQUIRY_WEBHOOK_SECRET).');
  process.exit(1);
}
if (!existsSync(OUT)) writeFileSync(OUT, '');
const seenKeys = new Set();

const read = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  req.on('error', reject);
});

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

http.createServer(async (req, res) => {
  const body = await read(req);
  if (req.url === '/__mode' && req.method === 'POST') {
    const cfg = JSON.parse(body || '{}');
    mode = cfg.mode || 'ok';
    if (cfg.delay) delay = Number(cfg.delay);
    console.log(`[sink] mode → ${mode}${mode === 'slow' ? ` (${delay} ms)` : ''}`);
    return send(res, 200, { mode, delay });
  }
  if (req.url === '/__deliveries' && req.method === 'GET') {
    const lines = readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    return send(res, 200, lines);
  }
  if (req.url === '/__reset' && req.method === 'POST') {
    writeFileSync(OUT, '');
    seenKeys.clear();
    return send(res, 200, { reset: true });
  }
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });

  const ts = req.headers['x-hw-timestamp'] || '';
  const given = String(req.headers['x-hw-signature'] || '').replace(/^sha256=/, '');
  const expected = createHmac('sha256', SECRET).update(`${ts}.${body}`).digest('hex');
  const verified = given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  const fresh = Math.abs(Date.now() / 1000 - Number(ts)) < 300;

  if (mode === 'slow') await new Promise((r) => setTimeout(r, delay));
  if (mode === 'fail') {
    console.log('[sink] simulated failure (500)');
    return send(res, 500, { error: 'simulated failure' });
  }
  if (!verified || !fresh) {
    console.log('[sink] rejected: bad signature or stale timestamp');
    return send(res, 401, { error: 'bad signature' });
  }
  let payload = null;
  try { payload = JSON.parse(body); } catch { /* keep null */ }
  // Like real providers, a repeated Idempotency-Key is acknowledged but not delivered twice.
  const key = req.headers['idempotency-key'] || null;
  const duplicate = Boolean(key && seenKeys.has(key));
  if (key) seenKeys.add(key);
  appendFileSync(OUT, `${JSON.stringify({ receivedAt: new Date().toISOString(), verified, idempotencyKey: key, duplicate, payload })}\n`);
  console.log(`[sink] ${duplicate ? 'duplicate acknowledged (not delivered again)' : 'delivery recorded'}: ${payload && payload.ref}`);
  return send(res, 200, { received: true, duplicate });
}).listen(PORT, '127.0.0.1', () => console.log(`[sink] listening on http://127.0.0.1:${PORT} (mode: ${mode}) → ${OUT}`));
