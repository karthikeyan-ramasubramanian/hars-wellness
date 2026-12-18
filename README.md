# hars-wellness

Website of **Har's Wellness**, a naturopathy and aesthetic clinic in Pallikaranai, Chennai: https://harswellness.in

This is static HTML built by a zero-dependency Node script and hosted on **Cloudflare Pages**. Pages Functions handle the enquiry form. **Pushing to `main` deploys to production.**

## Quick start

```sh
npm run dev          # preview build + local Cloudflare Pages emulator → http://127.0.0.1:8788
npm test             # validation rules, enquiry API and release gates (node:test, no installs needed)
```

`npm run dev` needs the QA tools once: `cd tools && npm install`. That folder holds wrangler, Lighthouse (which brings axe-core), Puppeteer, html-validate and sharp, pinned by its lock file. **It is never deployed.** For the form to deliver locally:
1. copy `.dev.vars.example` to `.dev.vars`;
2. point the webhook at the local test inbox: `node tools/scripts/webhook-sink.mjs --port=8799 --secret=<same secret>`.

| Command | Builds |
|---|---|
| `npm run build:preview` | Every page, with draft banners and reviewer notes; noindex; no analytics |
| `npm run build:release` | **What Cloudflare runs.** Only signed-off pages; fails unless Home, Contact and Privacy are approved |
| `npm run build` | Strict: fails while any page awaits sign-off |

On Cloudflare, any branch other than `main` always builds as a preview.

## Layout

```
src/site.config.mjs   the one business record (name, address, phone, hours, practitioner, links)
src/data/             FAQs, services, sources, testimonials (consent-gated), sign-off register (review.mjs)
src/pages/            one module per page        src/lib/   layout, components, schema, sign-off
src/styles/           design system CSS          src/scripts/  site.js, enquiry.js
functions/api/        enquiry.js (form), event.js (cookieless counts)
server/, shared/      delivery, storage, hashing; validation shared by browser and server
scripts/build.mjs     build → dist/ (sitemap, robots, _headers, _redirects, 404, lints and release gates)
tests/                npm test               tools/    QA only, never deployed
legacy/               the previous site, kept for reference
docs/                 audit, plans, reports, checklists — start at docs/README.md
```

## Before anything goes live

Read [`docs/DEPLOYMENT_CHECKLIST.md`](docs/DEPLOYMENT_CHECKLIST.md):
- clinical sign-off by Dr. Thamaraiselvi P (`src/data/review.mjs`, `docs/CLINICAL_REVIEW.md`);
- business facts confirmed;
- delivery secrets set in Cloudflare;
- one real test enquiry **witnessed** arriving at the clinic.
