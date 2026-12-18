/**
 * POST /api/event: cookieless, aggregate interaction counts (Cloudflare Pages Function).
 * Accepts only whitelisted event names and coarse categories. No identifiers, no IP storage,
 * no page addresses, no form contents.
 *
 * Storage: Workers Analytics Engine binding EVENTS (preferred) or daily counters in ENQUIRY_KV.
 * With neither bound the request is accepted and discarded.
 */
const EVENTS = new Set(['call_click', 'whatsapp_click', 'directions_click', 'book_click', 'enquiry_start', 'form_error', 'enquiry_accepted', 'map_open']);
const GROUPS = new Set(['home', 'contact', 'services', 'service', 'about', 'doctor', 'faq', 'knowledge', 'article', 'testimonials', 'legal', 'utility', 'other']);
const REFERRALS = new Set(['direct', 'google', 'google_business_profile', 'other_search', 'instagram', 'facebook', 'youtube', 'whatsapp', 'ai_assistant', 'referral', 'campaign', 'unknown']);

const done = (status = 204) => new Response(null, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export async function onRequest({ request, env, waitUntil }) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return done(403);
  if (Number(request.headers.get('content-length') || 0) > 512) return done(413);

  let body;
  try {
    const text = await request.text();
    if (text.length > 512) return done(413);
    body = JSON.parse(text);
  } catch {
    return done(400);
  }
  if (!body || !EVENTS.has(body.e)) return done(400);

  const event = body.e;
  const group = GROUPS.has(body.g) ? body.g : 'other';
  const referral = REFERRALS.has(body.r) ? body.r : 'unknown';
  const reason = typeof body.x === 'string' && /^[a-z0-9_]{1,24}$/.test(body.x) ? body.x : '';

  if (env.EVENTS && typeof env.EVENTS.writeDataPoint === 'function') {
    env.EVENTS.writeDataPoint({ blobs: [event, group, referral, reason], doubles: [1], indexes: [event] });
  } else if (env.ENQUIRY_KV) {
    const day = new Date().toISOString().slice(0, 10);
    const key = `evt:${day}:${event}:${group}:${referral}${reason ? `:${reason}` : ''}`;
    waitUntil((async () => {
      const current = Number(await env.ENQUIRY_KV.get(key)) || 0;
      await env.ENQUIRY_KV.put(key, String(current + 1), { expirationTtl: 400 * 86400 });
    })().catch(() => {}));
  }
  return done(204);
}
