/**
 * POST /api/enquiry: appointment requests (Cloudflare Pages Function).
 *
 * Success (HTTP 200, { ok: true, ref }) is returned ONLY after a delivery channel confirms the request.
 * Every other outcome is an error the visitor sees, with phone and WhatsApp offered instead.
 *
 * Protection: same-origin check, size limit, honeypot, minimum fill time, optional Turnstile,
 * server-side validation, per-connection and per-number rate limits, idempotency and duplicate checks.
 * Logs contain reference numbers and outcomes only, never names, numbers or notes.
 */
import { validateEnquiry, TOPIC_LABELS, CALLBACK_LABELS, SOURCE_LABELS } from '../../shared/enquiry-rules.mjs';
import { deliveryChannels, deliver } from '../../server/delivery.js';
import { store } from '../../server/store.js';
import { hmacHex, hashSecret, makeRef, refFromKey } from '../../server/crypto.js';

const MAX_BODY_BYTES = 8 * 1024;
const MIN_FILL_MS = 2000;
const IP_LIMIT = { windowSeconds: 600, max: 5 };
const PHONE_LIMIT = { windowSeconds: 3600, max: 3 };
const DUPLICATE_TTL = 600;
const IDEMPOTENCY_TTL = 86400;
const DELIVERY_TIMEOUT_MS = 8000;

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};

const log = (event, data = {}) => console.log(JSON.stringify({ event, ...data }));

function allowedOrigins(request, env) {
  const own = new URL(request.url).origin;
  const extra = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  return new Set([own, ...extra]);
}

async function verifyTurnstile(secret, token, ip, idempotencyKey) {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  if (idempotencyKey) form.append('idempotency_key', idempotencyKey);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const data = await res.json();
    return data && data.success === true;
  } catch {
    return false;
  }
}

const safePage = (value) => (typeof value === 'string' && /^\/[a-z0-9\-/]{0,80}$/.test(value) ? value : '/contact');

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  const isFormPost = contentType.startsWith('application/x-www-form-urlencoded');
  const wantsJson = !isFormPost || (request.headers.get('accept') || '').includes('application/json');

  const reply = (status, body) => {
    if (!wantsJson) {
      const to = status === 200 ? '/enquiry-received' : '/enquiry-problem';
      return new Response(null, { status: 303, headers: { Location: new URL(to, url.origin).toString(), 'Cache-Control': 'no-store' } });
    }
    return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
  };
  const fail = (status, code, extra = {}) => reply(status, { ok: false, code, ...extra });

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, code: 'method_not_allowed' }), { status: 405, headers: { ...JSON_HEADERS, Allow: 'POST' } });
  }

  // 1. Same-origin only.
  const origin = request.headers.get('origin');
  if (origin && !allowedOrigins(request, env).has(origin)) return fail(403, 'forbidden_origin');
  if (!origin && request.headers.get('sec-fetch-site') === 'cross-site') return fail(403, 'forbidden_origin');

  // 2. Size and format.
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) return fail(413, 'too_large');
  let raw;
  try {
    raw = await request.text();
  } catch {
    return fail(400, 'bad_request');
  }
  if (raw.length > MAX_BODY_BYTES) return fail(413, 'too_large');

  let input;
  if (contentType.startsWith('application/json')) {
    try {
      input = JSON.parse(raw);
    } catch {
      return fail(400, 'bad_request');
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) return fail(400, 'bad_request');
  } else if (isFormPost) {
    input = Object.fromEntries(new URLSearchParams(raw));
  } else {
    return fail(415, 'unsupported_media_type');
  }

  // 3. Bot traps. These return errors (never a fake success).
  if (String(input.hw_extra || '').trim() !== '') {
    log('enquiry_rejected', { reason: 'honeypot' });
    return fail(400, 'rejected');
  }
  const started = Number(input.started);
  if (Number.isFinite(started) && started > 0 && Date.now() - started < MIN_FILL_MS) {
    log('enquiry_rejected', { reason: 'too_fast' });
    return fail(400, 'too_fast');
  }

  const idem = typeof input.idem === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(input.idem) ? input.idem : null;

  if (env.TURNSTILE_SECRET_KEY) {
    const token = typeof input['cf-turnstile-response'] === 'string' ? input['cf-turnstile-response'] : '';
    if (!token) return fail(400, 'challenge_required');
    const passed = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, request.headers.get('cf-connecting-ip'), idem);
    if (!passed) {
      log('enquiry_rejected', { reason: 'challenge_failed' });
      return fail(400, 'challenge_failed');
    }
  }

  // 4. Validation (same rules as the browser).
  const result = validateEnquiry(input);
  if (!result.ok) return fail(422, 'invalid', { errors: result.errors });
  const data = result.data;

  // 5. Delivery must be configured; otherwise say so honestly.
  const channels = deliveryChannels(env);
  if (!channels.length) {
    log('enquiry_not_configured');
    return fail(503, 'not_configured');
  }

  const kv = store(env);
  const secret = hashSecret(env);

  // 6. Idempotent retries: the same submission returns its original reference.
  if (idem) {
    const previous = await kv.get(`idem:${idem}`);
    if (previous && previous.ref) {
      log('enquiry_repeat', { ref: previous.ref, kind: 'idempotent' });
      return reply(200, { ok: true, ref: previous.ref, repeat: true });
    }
  }

  // 7. Identical request sent again within 10 minutes (e.g. double tap, back button).
  const contentKey = await hmacHex(secret, `content:${data.phone}|${data.name.toLowerCase()}|${data.topic}|${data.callback}|${data.note}`);
  const duplicate = await kv.get(`dup:${contentKey}`);
  if (duplicate && duplicate.ref) {
    log('enquiry_repeat', { ref: duplicate.ref, kind: 'duplicate' });
    return reply(200, { ok: true, ref: duplicate.ref, repeat: true });
  }

  // 8. Rate limits (keys are hashes).
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const ipLimit = await kv.hit(`rl:ip:${await hmacHex(secret, `ip:${ip}`)}`, IP_LIMIT.windowSeconds, IP_LIMIT.max);
  if (!ipLimit.allowed) {
    log('enquiry_rate_limited', { scope: 'connection' });
    return fail(429, 'rate_limited', { retryAfter: ipLimit.retryAfter });
  }
  const phoneLimit = await kv.hit(`rl:ph:${await hmacHex(secret, `phone:${data.phone}`)}`, PHONE_LIMIT.windowSeconds, PHONE_LIMIT.max);
  if (!phoneLimit.allowed) {
    log('enquiry_rate_limited', { scope: 'number' });
    return fail(429, 'rate_limited', { retryAfter: phoneLimit.retryAfter });
  }

  // 9. Deliver.
  const ref = idem ? await refFromKey(secret, idem) : makeRef();
  const enquiry = {
    ref,
    receivedAt: new Date(),
    ...data,
    topicLabel: data.topic ? TOPIC_LABELS[data.topic] : '',
    callbackLabel: CALLBACK_LABELS[data.callback] || 'Any time',
    page: safePage(input.page),
    sourceLabel: Object.prototype.hasOwnProperty.call(SOURCE_LABELS, input.source) ? SOURCE_LABELS[input.source] : 'Not known',
    origin: url.origin,
  };
  const t0 = Date.now();
  const timeoutMs = Math.min(10000, Math.max(1000, Number(env.ENQUIRY_DELIVERY_TIMEOUT_MS) || DELIVERY_TIMEOUT_MS));
  const outcome = await deliver(env, channels, enquiry, { timeoutMs });
  const summary = outcome.results.map((r) => ({ channel: r.channel, ok: r.ok, ms: r.ms, ...(r.ok ? {} : { error: r.error }) }));
  if (!outcome.ok) {
    log(outcome.uncertain ? 'enquiry_delivery_uncertain' : 'enquiry_delivery_failed', { ref, store: kv.kind, results: summary });
    return fail(502, outcome.uncertain ? 'delivery_uncertain' : 'delivery_failed');
  }

  const writes = [kv.put(`dup:${contentKey}`, { ref }, DUPLICATE_TTL)];
  if (idem) writes.push(kv.put(`idem:${idem}`, { ref }, IDEMPOTENCY_TTL));
  context.waitUntil(Promise.all(writes).catch(() => log('enquiry_store_failed', { ref })));

  log('enquiry_accepted', { ref, store: kv.kind, ms: Date.now() - t0, results: summary });
  return reply(200, { ok: true, ref });
}
