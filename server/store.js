/**
 * Short-lived storage for duplicate prevention and rate limiting.
 * Uses the ENQUIRY_KV namespace when bound (recommended in production); otherwise an in-memory map,
 * which only protects a single Worker instance (fine for local development).
 * Keys are HMAC hashes, never names, phone numbers or IP addresses.
 */
const memory = new Map();

export function store(env) {
  const kv = env.ENQUIRY_KV;
  const api = {
    kind: kv ? 'kv' : 'memory',
    async get(key) {
      if (kv) return kv.get(key, 'json');
      const entry = memory.get(key);
      if (!entry) return null;
      if (entry.expires < Date.now()) { memory.delete(key); return null; }
      return entry.value;
    },
    async put(key, value, ttlSeconds) {
      if (kv) return kv.put(key, JSON.stringify(value), { expirationTtl: Math.max(60, Math.ceil(ttlSeconds)) });
      memory.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
      return undefined;
    },
    async delete(key) {
      if (kv) return kv.delete(key);
      memory.delete(key);
      return undefined;
    },
    /** Fixed-window counter. Returns { allowed, retryAfter }. */
    async hit(key, windowSeconds, max) {
      const windowMs = windowSeconds * 1000;
      const bucket = Math.floor(Date.now() / windowMs);
      const k = `${key}:${bucket}`;
      const count = Number(await api.get(k)) || 0;
      if (count >= max) {
        const retryAfter = Math.ceil((windowMs - (Date.now() % windowMs)) / 1000);
        return { allowed: false, retryAfter };
      }
      await api.put(k, count + 1, windowSeconds + 60);
      return { allowed: true, retryAfter: 0 };
    },
  };
  return api;
}
