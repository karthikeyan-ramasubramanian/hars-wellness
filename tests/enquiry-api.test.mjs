/**
 * Integration tests for functions/api/enquiry.js with the network stubbed.
 * Proves: success only after confirmed delivery, exactly one delivery per request, honest failures,
 * duplicate/idempotency handling, rate limits, the no-JavaScript path, and no personal data in logs.
 */
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { onRequest } from '../functions/api/enquiry.js';

const ORIGIN = 'https://harswellness.in';
const SECRET = 'test-webhook-secret';
const WEBHOOK = 'https://hooks.example.test/enquiry';
const realFetch = globalThis.fetch;
const realLog = console.log;

let calls;
let logs;
let fetchMode;
let ipCounter = 0;
let phoneCounter = 0;

const nextIp = () => `198.51.100.${(ipCounter += 1)}`;
const nextPhone = () => `98${String(76000000 + (phoneCounter += 1)).padStart(8, '0')}`;

beforeEach(() => {
  calls = [];
  logs = [];
  fetchMode = 'ok';
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (fetchMode === 'fail') return new Response('nope', { status: 500 });
    if (fetchMode === 'hang') {
      return new Promise((resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
      });
    }
    if (fetchMode === 'email-fails' && String(url).includes('resend')) return new Response('{}', { status: 422 });
    return new Response(JSON.stringify({ id: 'msg_1' }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  console.log = (...args) => logs.push(args.join(' '));
});

afterEach(() => {
  globalThis.fetch = realFetch;
  console.log = realLog;
});

const webhookEnv = (extra = {}) => ({ ENQUIRY_WEBHOOK_URL: WEBHOOK, ENQUIRY_WEBHOOK_SECRET: SECRET, ENQUIRY_HASH_SECRET: 'hash', ...extra });

function valid(overrides = {}) {
  return {
    name: 'Test Patient',
    phone: nextPhone(),
    topic: 'consultation',
    callback: 'morning',
    note: 'Testing only',
    consent: 'yes',
    hw_extra: '',
    started: String(Date.now() - 10000),
    idem: crypto.randomUUID(),
    page: '/contact',
    source: 'google_business_profile',
    ...overrides,
  };
}

async function call(body, { env = webhookEnv(), method = 'POST', origin = ORIGIN, contentType = 'application/json', ip = nextIp(), accept = 'application/json' } = {}) {
  const headers = { 'cf-connecting-ip': ip, accept };
  if (origin) headers.origin = origin;
  if (contentType) headers['content-type'] = contentType;
  const payload = body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body));
  const request = new Request(`${ORIGIN}/api/enquiry`, { method, headers, body: method === 'GET' ? undefined : payload });
  const pending = [];
  const res = await onRequest({ request, env, waitUntil: (p) => pending.push(p) });
  await Promise.all(pending);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, json, headers: res.headers };
}

test('rejects other methods', async () => {
  const r = await call(undefined, { method: 'GET' });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('allow'), 'POST');
});

test('rejects cross-origin posts', async () => {
  const r = await call(valid(), { origin: 'https://evil.example' });
  assert.equal(r.status, 403);
  assert.equal(calls.length, 0);
});

test('rejects unsupported content types and malformed JSON', async () => {
  assert.equal((await call('x', { contentType: 'text/plain' })).status, 415);
  assert.equal((await call('{bad json', {})).status, 400);
  assert.equal((await call('[1,2]', {})).status, 400);
});

test('honeypot is an error, never a fake success', async () => {
  const r = await call(valid({ hw_extra: 'http://spam' }));
  assert.equal(r.status, 400);
  assert.equal(r.json.ok, false);
  assert.equal(calls.length, 0);
});

test('submissions faster than a person can type are rejected', async () => {
  const r = await call(valid({ started: String(Date.now() - 300) }));
  assert.equal(r.status, 400);
  assert.equal(r.json.code, 'too_fast');
  assert.equal(calls.length, 0);
});

test('invalid fields return 422 with messages', async () => {
  const r = await call(valid({ name: '', phone: '123', consent: '' }));
  assert.equal(r.status, 422);
  assert.deepEqual(Object.keys(r.json.errors).sort(), ['consent', 'name', 'phone']);
  assert.equal(calls.length, 0);
});

test('unconfigured delivery says so (503) and sends nothing', async () => {
  const r = await call(valid(), { env: {} });
  assert.equal(r.status, 503);
  assert.equal(r.json.code, 'not_configured');
  assert.equal(calls.length, 0);
});

test('valid request: exactly one signed delivery, then success with a reference', async () => {
  const body = valid();
  const r = await call(body);
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.match(r.json.ref, /^HW-[2-9A-HJKMNP-Z]{6}$/);
  assert.equal(calls.length, 1);
  const { url, init } = calls[0];
  assert.equal(url, WEBHOOK);
  const ts = init.headers['X-HW-Timestamp'];
  const expected = createHmac('sha256', SECRET).update(`${ts}.${init.body}`).digest('hex');
  assert.equal(init.headers['X-HW-Signature'], `sha256=${expected}`);
  const delivered = JSON.parse(init.body);
  assert.equal(delivered.ref, r.json.ref);
  assert.equal(delivered.phone, `+91${body.phone}`);
  assert.equal(delivered.topic, 'Naturopathy consultation');
  assert.equal(delivered.found_via, 'Google Business Profile / Maps');
  assert.doesNotMatch(delivered.subject, /Test Patient|\d{10}/, 'subject must not contain personal data');
  const logText = logs.join('\n');
  assert.doesNotMatch(logText, /Test Patient/);
  assert.ok(!logText.includes(body.phone), 'logs must not contain the phone number');
  assert.match(logText, /enquiry_accepted/);
});

test('retrying the same submission returns the original reference without re-sending', async () => {
  const body = valid();
  const first = await call(body);
  const again = await call(body);
  assert.equal(again.status, 200);
  assert.equal(again.json.ref, first.json.ref);
  assert.equal(again.json.repeat, true);
  assert.equal(calls.length, 1);
});

test('identical content with a new idempotency key is treated as a duplicate', async () => {
  const body = valid();
  const first = await call(body);
  const second = await call({ ...body, idem: crypto.randomUUID() });
  assert.equal(second.json.ref, first.json.ref);
  assert.equal(calls.length, 1);
});

test('delivery failure is reported (502), never as success', async () => {
  fetchMode = 'fail';
  const r = await call(valid());
  assert.equal(r.status, 502);
  assert.equal(r.json.ok, false);
  assert.equal(r.json.code, 'delivery_failed');
  assert.match(logs.join('\n'), /enquiry_delivery_failed/);
});

test('a hanging provider times out and is reported as uncertain, not as success', async () => {
  fetchMode = 'hang';
  const t0 = Date.now();
  const r = await call(valid(), { env: webhookEnv({ ENQUIRY_DELIVERY_TIMEOUT_MS: '1000' }) });
  assert.equal(r.status, 502);
  assert.equal(r.json.code, 'delivery_uncertain');
  assert.ok(Date.now() - t0 < 3000);
});

test('a retry after an uncertain attempt reuses the same reference and provider idempotency key', async () => {
  const body = valid();
  fetchMode = 'hang';
  await call(body, { env: webhookEnv({ ENQUIRY_DELIVERY_TIMEOUT_MS: '1000' }) });
  fetchMode = 'ok';
  const retry = await call(body);
  assert.equal(retry.status, 200);
  const keys = calls.map((c) => c.init.headers['Idempotency-Key']);
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1], 'same provider idempotency key on both attempts');
  assert.equal(keys[1], `enquiry-${retry.json.ref}`);
});

test('after a failure, a retry with the same key can still succeed', async () => {
  const body = valid();
  fetchMode = 'fail';
  assert.equal((await call(body)).status, 502);
  fetchMode = 'ok';
  const retry = await call(body);
  assert.equal(retry.status, 200);
  assert.ok(retry.json.ref);
});

test('email via Resend: correct request, no personal data in the subject', async () => {
  const env = { RESEND_API_KEY: 're_test', ENQUIRY_FROM: 'Website <web@example.test>', ENQUIRY_TO: 'clinic@example.test, backup@example.test', ENQUIRY_HASH_SECRET: 'h' };
  const r = await call(valid(), { env });
  assert.equal(r.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.resend.com/emails');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer re_test');
  const sent = JSON.parse(calls[0].init.body);
  assert.deepEqual(sent.to, ['clinic@example.test', 'backup@example.test']);
  assert.equal(sent.subject, `New appointment request ${r.json.ref}`);
  assert.match(sent.text, /NOT confirmed/);
  assert.equal(sent.html, undefined, 'plain text only');
});

test('two channels: success if one confirms; the failure is logged', async () => {
  fetchMode = 'email-fails';
  const env = webhookEnv({ RESEND_API_KEY: 're_test', ENQUIRY_FROM: 'a@example.test', ENQUIRY_TO: 'b@example.test' });
  const r = await call(valid(), { env });
  assert.equal(r.status, 200);
  assert.equal(calls.length, 2);
  assert.match(logs.join('\n'), /"channel":"email","ok":false/);
});

test('rate limit: five requests per connection per 10 minutes', async () => {
  const ip = nextIp();
  const statuses = [];
  for (let i = 0; i < 6; i += 1) statuses.push((await call(valid(), { ip })).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
});

test('rate limit: three requests per mobile number per hour', async () => {
  const phone = nextPhone();
  const statuses = [];
  for (let i = 0; i < 4; i += 1) statuses.push((await call(valid({ phone, note: `note ${i}` }))).status);
  assert.deepEqual(statuses, [200, 200, 200, 429]);
});

test('no-JavaScript form posts redirect to the right result page', async () => {
  const form = (obj) => new URLSearchParams(obj).toString();
  const ok = await call(form(valid()), { contentType: 'application/x-www-form-urlencoded', accept: 'text/html' });
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get('location'), `${ORIGIN}/enquiry-received`);
  const bad = await call(form(valid({ phone: '1' })), { contentType: 'application/x-www-form-urlencoded', accept: 'text/html' });
  assert.equal(bad.status, 303);
  assert.equal(bad.headers.get('location'), `${ORIGIN}/enquiry-problem`);
});

test('oversized bodies are refused', async () => {
  const r = await call(valid({ note: 'x'.repeat(9000) }));
  assert.equal(r.status, 413);
});
