# Measurement plan

**Question to answer:** are people finding the clinic and getting in touch again, and through which channel?

Measure what the clinic actually receives: requests, calls, WhatsApp messages, direction requests and walk-ins. Do this privately, without sending health information to anyone. Analytics must never block or slow the enquiry form; this is verified in `TESTING_REPORT.md`.

## 1. Key results

| Result | Source | Notes |
|---|---|---|
| **Requests received** (website form) | The enquiry e-mail or webhook. Each request has a reference `HW-XXXXXX` and a line **"Found us via: …"** | The definitive count, because it is what the clinic actually gets. Duplicates are already removed. |
| Calls | GBP Insights (calls from the profile) + website `call_click` + the clinic's own call log | A tap is not a call; use the clinic log for "real" calls |
| WhatsApp conversations | Website `whatsapp_click` + the WhatsApp chat list | |
| Direction requests | GBP Insights + website `directions_click` | |
| Walk-ins | Clinic log: date, "how did you hear about us?", new or returning | The only source for walk-ins |
| Form health | `enquiry_start`, `form_error` (with reason), `enquiry_accepted` | A rising error rate is a fault signal |
| Search visibility | Search Console (clicks and impressions; branded vs service queries) | |

## 2. The three measurement layers

**1. First-party counts** (`/api/event`):
- **Cookieless.** No identifiers, no IP storage, no page addresses, no form contents.
- **Stored** in Cloudflare Workers Analytics Engine (binding `EVENTS`), or as daily counters in KV (`ENQUIRY_KV`, keys `evt:<day>:<event>:<group>:<referral>[:reason]`, kept 400 days). With neither bound, events are accepted and discarded.
- **Fields:**
  - event: `call_click`, `whatsapp_click`, `directions_click`, `book_click`, `enquiry_start`, `form_error`, `enquiry_accepted`, `map_open`;
  - page group: home / service / article / contact / …;
  - referral category: direct, google, google_business_profile, other_search, instagram, facebook, youtube, whatsapp, ai_assistant, referral, campaign, unknown;
  - for errors only, a short reason code.
- Verified in Chrome: payloads carry only the keys `e`, `g`, `r` and `x` (E2E scenario 11).

**2. Google Analytics 4** (`G-DVFVZY7VY1`, the existing property, so 30- and 60-day comparisons stay continuous):
- **Production builds only.** Previews never send hits.
- **Loads late:** after the first interaction, or about 6 s after the page loads.
- **Settings in code:**
  - consent defaults deny ad storage, ad user data and ad personalisation;
  - `ads_data_redaction` on;
  - Google signals and ad personalisation off.
- **What is sent:**
  - page location = origin + path + **campaign tags only** (`utm_source`, `utm_medium`, `utm_campaign`, `utm_id`);
  - referrer = same-site path, or **origin only** for other sites;
  - pages about health topics are reported under neutral names (table below);
  - before GA loads, unused query parameters are removed from the address bar, so GA's automatic site search cannot read words such as `?q=pcos`.
- **Never sent:** names, phone numbers, messages, the selected topic, `utm_term` and `utm_content`. All verified by `tools/scripts/ga-privacy-check.mjs`, 11/11 checks.
- **Off** when the browser sends Global Privacy Control or Do Not Track, or when the visitor turns it off on `/privacy`.

**3. Enquiry "Found us via":** the same coarse referral category, attached to each request so the clinic sees it in the e-mail. This is the simplest way to see whether Google Business Profile produces enquiries.

### Neutral names for health pages (GA4 only)

| Real page | Reported as |
|---|---|
| `/pcos-lifestyle-support` | `/service-b`, "Service page B" |
| `/knowledge-centre/pcos-guide` | `/guide-1` |
| `/knowledge-centre/manual-facial-lifting-guide` | `/guide-2` |
| `/knowledge-centre/facial-lifting-vs-facial-cupping` | `/guide-3` |
| `/knowledge-centre/face-sculpting-double-chin` | `/guide-4` |
| `/knowledge-centre/facial-massage-after-30` | `/guide-5` |

All other pages use their real path. Keep this table private; it is what lets the team read the reports.

## 3. GA4 admin settings to apply (owner; the setting is in the GA4 interface, not in code)

1. **Admin → Data streams → Enhanced measurement:**
   - turn **off** "Form interactions", which duplicates `enquiry_start` and sends field names;
   - turn **off** "Site search" (defence in depth: the site has no search);
   - keep page views, scrolls and outbound clicks.
2. **Key events (conversions):** mark `enquiry_accepted`, `call_click`, `whatsapp_click` and `directions_click`.
3. **Data retention:** 2 months is the most privacy-protective setting. Standard reports are unaffected; only explorations lose older detail.
4. **Do not link Google Ads**, and leave Google signals off, unless the privacy notice is updated first.
5. **Campaign names must never contain a health condition.** For example, use `utm_campaign=gbp`, not `pcos-offer`. Campaign tags are the one thing passed through as written.

## 4. Tagging links the clinic controls

- **Google Business Profile website link:** `https://harswellness.in/?utm_source=google&utm_medium=organic&utm_campaign=gbp`
- **GBP appointment link:** `https://harswellness.in/contact?utm_source=google&utm_medium=organic&utm_campaign=gbp-appointment#enquiry`
- **Instagram bio:** `https://harswellness.in/?utm_source=instagram&utm_medium=social&utm_campaign=bio`
- **YouTube "About":** `https://harswellness.in/?utm_source=youtube&utm_medium=social&utm_campaign=about`
- **WhatsApp status or broadcast:** `…?utm_source=whatsapp&utm_medium=social&utm_campaign=<month>`

All of these were checked against the site's classifier (Chrome, 18 Dec 2026). GBP links register as "Google Business Profile / Maps".

## 5. Baseline (collect before launch)

The clinic should record, for **the last 60 days and the 60 days before**:
- GBP calls, direction requests and website clicks;
- Search Console clicks and impressions (total, branded, service);
- GA4 sessions and key events, if any were set up;
- WhatsApp and phone enquiries from the clinic's own records;
- walk-ins.

This tells us whether the drop came from Maps or GBP, from search, or from the broken website form, which delivered **nothing** on Cloudflare Pages (HW-001).

## 6. Weekly tally (one row per week; a shared sheet is enough)

| Week | Website requests | …of which via GBP | Calls (clinic log) | WhatsApp chats | Walk-ins (new) | GBP calls | GBP directions | GBP website clicks | Form errors / starts | Notes (changes made) |
|---|---|---|---|---|---|---|---|---|---|---|

## 7. Reviews at 30 and 60 days after launch

Compare against the baseline. At 30 days, check:
- Are requests arriving, and are all delivered? Every request has a reference and nothing failed silently.
- The form error rate. If `form_error`/`enquiry_start` is above about 10%, look at the reason codes.
- Search Console: indexing and coverage of the new pages, and no 404 spikes from old URLs.
- GBP: any change in calls and directions after fixing the profile.

At 60 days: the trend in requests, calls, walk-ins and found-via mix; which pages people arrive on (Search Console and GA4); and which guides lead to `book_click`.

**Decide the next content and listing work from the data.** For example, if GBP drives most walk-ins, prioritise photos and review requests.

**Field performance:** Chrome UX Report data will probably not exist at this traffic level. Re-run the lab tests (`PERFORMANCE_REPORT.md`) after launch on the live URL. Use Search Console's Core Web Vitals report if it shows data.
