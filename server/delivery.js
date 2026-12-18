/**
 * Enquiry delivery. A request counts as delivered only when at least one configured channel
 * confirms acceptance (HTTP 2xx). Nothing here logs personal details.
 *
 * Channels (configure one or both as Pages secrets/variables):
 *   email   - Resend API: RESEND_API_KEY, ENQUIRY_FROM (verified sender), ENQUIRY_TO (comma-separated)
 *   webhook - any HTTPS endpoint: ENQUIRY_WEBHOOK_URL, ENQUIRY_WEBHOOK_SECRET (HMAC-SHA256 signature)
 */
import { hmacHex } from './crypto.js';

export function deliveryChannels(env) {
  const channels = [];
  if (env.RESEND_API_KEY && env.ENQUIRY_FROM && env.ENQUIRY_TO) channels.push('email');
  if (env.ENQUIRY_WEBHOOK_URL && env.ENQUIRY_WEBHOOK_SECRET) channels.push('webhook');
  return channels;
}

const ist = (date) => new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
}).format(date);

const displayPhone = (tenDigits) => `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;

export function formatEnquiry(e) {
  const lines = [
    'New appointment request from the website',
    '',
    `Reference:      ${e.ref}`,
    `Received:       ${ist(e.receivedAt)} (IST)`,
    '',
    `Name:           ${e.name}`,
    `Mobile:         ${displayPhone(e.phone)}`,
    `Best time:      ${e.callbackLabel}`,
    `Interested in:  ${e.topicLabel || 'Not specified'}`,
    `Found us via:   ${e.sourceLabel || 'Not known'}`,
  ];
  if (e.note) lines.push('', 'Note from the visitor:', ...e.note.split('\n').map((l) => `  ${l}`));
  lines.push(
    '',
    `Call:      tel:+91${e.phone}`,
    `WhatsApp:  https://wa.me/91${e.phone}`,
    '',
    'The visitor asked to be contacted by phone or WhatsApp about this request.',
    'Their appointment is NOT confirmed until the clinic agrees a time with them.',
    '',
    `Sent from ${e.origin}${e.page}`,
  );
  // Subject carries no personal or health details (lock-screen previews).
  return { subject: `New appointment request ${e.ref}`, text: lines.join('\n') };
}

async function withTimeout(ms, fn) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function sendEmail(env, e, signal) {
  const { subject, text } = formatEnquiry(e);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `enquiry-${e.ref}`,
    },
    body: JSON.stringify({
      from: env.ENQUIRY_FROM,
      to: env.ENQUIRY_TO.split(',').map((s) => s.trim()).filter(Boolean),
      subject,
      text,
    }),
  });
  if (!res.ok) throw new Error(`email provider status ${res.status}`);
  return res.status;
}

async function sendWebhook(env, e, signal) {
  const { subject, text } = formatEnquiry(e);
  const body = JSON.stringify({
    type: 'appointment_request',
    ref: e.ref,
    received_at: e.receivedAt.toISOString(),
    name: e.name,
    phone: `+91${e.phone}`,
    callback_time: e.callbackLabel,
    topic: e.topicLabel || '',
    note: e.note || '',
    page: e.page,
    found_via: e.sourceLabel || 'Not known',
    subject,
    text,
  });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = await hmacHex(env.ENQUIRY_WEBHOOK_SECRET, `${timestamp}.${body}`);
  const res = await fetch(env.ENQUIRY_WEBHOOK_URL, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'X-HW-Timestamp': timestamp,
      'X-HW-Signature': `sha256=${signature}`,
      'Idempotency-Key': `enquiry-${e.ref}`,
    },
    body,
  });
  if (!res.ok) throw new Error(`webhook status ${res.status}`);
  return res.status;
}

const SENDERS = { email: sendEmail, webhook: sendWebhook };

/** Sends to every configured channel in parallel. ok = at least one channel confirmed. */
export async function deliver(env, channels, enquiry, { timeoutMs = 8000 } = {}) {
  const results = await Promise.all(channels.map(async (channel) => {
    const t0 = Date.now();
    try {
      const status = await withTimeout(timeoutMs, (signal) => SENDERS[channel](env, enquiry, signal));
      return { channel, ok: true, status, ms: Date.now() - t0 };
    } catch (err) {
      const error = err && err.name === 'AbortError' ? 'timeout' : String((err && err.message) || err).slice(0, 80);
      return { channel, ok: false, error, ms: Date.now() - t0 };
    }
  }));
  const ok = results.some((r) => r.ok);
  // A timeout means the provider may still have accepted the request: report it as uncertain, not as "not sent".
  const uncertain = !ok && results.some((r) => r.error === 'timeout');
  return { ok, uncertain, results };
}
