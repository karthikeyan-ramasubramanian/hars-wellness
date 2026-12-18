/** Small Web Crypto helpers for the Pages Functions (no dependencies). */
const enc = new TextEncoder();

export async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Secret used to scramble phone numbers and IP addresses before they are used as storage keys. */
export function hashSecret(env) {
  return env.ENQUIRY_HASH_SECRET || env.ENQUIRY_WEBHOOK_SECRET || env.RESEND_API_KEY || 'local-development-only';
}

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // no 0/O, 1/I/L

const toRef = (bytes) => `HW-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')}`;

/** Human-friendly reference such as HW-7K2M9Q. */
export function makeRef() {
  return toRef(crypto.getRandomValues(new Uint8Array(6)));
}

/**
 * Reference derived from the browser's idempotency key, so a retry of the same submission carries the
 * same reference (and therefore the same provider Idempotency-Key) and can never arrive twice.
 */
export async function refFromKey(secret, key) {
  const hex = await hmacHex(secret, `ref:${key}`);
  const bytes = new Uint8Array(6);
  for (let i = 0; i < 6; i += 1) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return toRef(bytes);
}
