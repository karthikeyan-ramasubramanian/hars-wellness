# Implementation plan

Branch: `redesign/premium-2026` (local; nothing pushed — pushing `main` auto-deploys to production).

## Architecture

```
src/
  site.config.mjs     single business record (NAP, hours, practitioner, links) + site settings
  lib/                html helpers, layout (head/header/footer/mobile bar), components, JSON-LD
  data/               FAQs (single source), services, testimonials (consent-gated), sources, review status
  pages/              one module per page: metadata + body
  styles/             design-system CSS (tokens → base → layout → components → pages)
  scripts/            client JS: site.js (nav, map, events), enquiry.js (form)
  static/             fonts, images, icons copied to dist
functions/api/        Cloudflare Pages Functions: enquiry.js (form), event.js (aggregate events)
server/               enquiry delivery (Resend / signed webhook), storage (KV or memory), hashing — used by functions/
shared/               enquiry validation rules shared by the browser script and the server
scripts/build.mjs     zero-dependency build → dist/ (hashed assets, sitemap, robots, _headers, _redirects, 404)
tools/                QA tooling (wrangler, puppeteer-core, lighthouse, sharp, html-validate) — never deployed
tests/                node:test: validation rules, enquiry API, release gates (`npm test`)
legacy/               previous hand-written site, kept for reference until launch is verified
```

Why: keeps the existing Cloudflare Pages host and plain HTML output (no framework, no client rendering), fixes the
form with the host's supported server runtime, and makes every page share one header, footer, business record and
schema generator so NAP and navigation can never drift again.

## Phases

1. **Evidence & baseline** — audit, screenshots, Lighthouse, live inquiry-path tests. ✅
2. **Foundations** — build script, design tokens, layout, components, image pipeline, fonts. ✅
3. **Lead path** — Pages Function, form UX, success/failure states, local sink tests, analytics events. ✅
4. **Milestone 1: Home + Contact** — implement, run locally, screenshots at 360/390/430/768/1024/1440/1920, iterate. ✅
5. **All pages** — About, Doctor profile, Services hub, Naturopathy, Aesthetic, Manual facial lifting, PCOS & women's
   wellness, Yoga, Testimonials, FAQ, Knowledge Centre + 5 articles, Privacy, 404, enquiry result pages. ✅
6. **SEO/GEO/AEO** — metadata, JSON-LD, sitemap, robots, redirects, internal links, sources. ✅
7. **Hardening** — `_headers` (CSP etc.), accessibility pass, performance pass. ✅
8. **QA** — unit tests, form tests (valid/invalid/duplicate/slow/offline/rejected/unconfigured), link crawl, redirect
   tests, HTML validation, schema checks, keyboard checks, screenshots of every template, Lighthouse ×3. ✅
9. **Reporting** — docs updated, final report, deployment + rollback instructions, owner checklists. ✅

## Release gates (cannot be completed locally; status in `PROJECT_STATUS.md` and `DEPLOYMENT_CHECKLIST.md`)

- Practitioner sign-off of clinical copy (`src/data/review.mjs`); production build refuses pending pages unless `--exclude-pending`.
- Owner confirmation of hours, walk-in policy, services offered, qualifications wording, testimonial permissions.
- E-mail/webhook credentials in Cloudflare Pages secrets; witnessed test delivery to the clinic inbox.
- Cloudflare Pages build settings: build command `npm run build:release`, output `dist` (`DEPLOYMENT_CHECKLIST.md` §2).
- Verified Google Maps place link for the clinic entrance.
