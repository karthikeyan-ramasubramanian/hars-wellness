# Implementation checklist

`[x]` = done and verified locally (evidence in brackets). `[ ]` = not done. Each open item says who it waits for.
Status as of 18 Dec 2026. **Nothing has been committed, pushed or deployed.**

## Process and documentation

- [x] Master prompt and client appendix read and treated as authoritative. The appendix is source material, not evidence of efficacy (`CONTENT_MAPPING.md`, `CLINICAL_REVIEW.md`).
- [x] Audit of the live site and repository, with baselines: screenshots, Lighthouse, enquiry path (`PROJECT_AUDIT.md`, `evidence/baseline/`, `evidence/lighthouse.json`).
- [x] Persistent docs:
  - PROJECT_AUDIT, IMPLEMENTATION_PLAN, this checklist, ISSUE_TRACKER, DESIGN_SYSTEM, SEO_GEO_AEO_STRATEGY;
  - CONTENT_MAPPING (+ `content-map.md`), URL_REDIRECT_MAPPING (+ `routes.md`), PERFORMANCE_REPORT, TESTING_REPORT, DEPLOYMENT_CHECKLIST, PROJECT_STATUS;
  - plus CLINICAL_REVIEW, MEASUREMENT_PLAN and the index `docs/README.md`.
- [x] PROJECT_STATUS kept current for continuity across context limits.

## Design

- [x] Premium, calm look; restrained glass (header, action bar, one panel) with a solid fallback. No carousels, popups, preloaders, stock or AI imagery (`DESIGN_SYSTEM.md`).
- [x] Design tokens, type scale, components and motion rules documented, with contrast ratios computed.
- [x] Milestone 1 (Home and Contact) built and captured at 360, 390, 430, 768, 1024, 1440 and 1920 px (`evidence/redesign/`).
- [x] Every template captured at the same 7 widths: 140 captures, no horizontal overflow, one H1 each (`TESTING_REPORT.md`).

## Pages

- [x] Home, About, Doctor profile, Services hub, Naturopathy, Aesthetic, PCOS & women's wellness, Manual facial lifting, Yoga, Testimonials (consent-gated), FAQ, Knowledge Centre + 5 articles, Contact, Privacy, 404, two enquiry-result pages.
- [x] Each page has a distinct search intent (`SEO_GEO_AEO_STRATEGY.md` §1). The build enforces one H1 per page and unique titles and descriptions; the 21 H1s in the release build are also all different (checked). There are no doorway or duplicate pages.
- [ ] **Sign-off** of every page (`src/data/review.mjs`). *Waits for the owner, and for Dr. Thamaraiselvi P on clinical pages.*

## Content and claims

- [x] All client content mapped, including the 10 FAQs, 6 AI-search questions, 4 image suggestions and 3 article topics (`CONTENT_MAPPING.md`).
- [x] No fabricated claims. The build fails on banned claim patterns; claims removed from the old site are listed (`CLINICAL_REVIEW.md` §5).
- [x] Evidence-based statements cite verified sources. Source gaps are flagged and not cited (`CLINICAL_REVIEW.md` §3–4).
- [x] Medical-review questions listed per page (`CLINICAL_REVIEW.md` §2).
- [x] Reviewer attribution only from the sign-off record. The build refuses clinical approvals not in the practitioner's name (release gates).
- [ ] Business facts confirmed: hours, services, fees, qualifications, Maps pin. *Waits for the owner.*
- [ ] Testimonial consent. *Waits for the owner. Until then Testimonials is held back, with a temporary 302.*

## SEO, local SEO, GEO and AEO

- [x] Metadata, canonical URLs, sitemap, robots, 404, clean URLs, and 301s/308s from the old URLs; every redirect verified in one hop (`URL_REDIRECT_MAPPING.md`).
- [x] JSON-LD built from one business record: clinic, practitioner, services, articles, breadcrumbs. FAQPage only where the Q&A is visible. No unverified coordinates.
- [x] Local SEO: identical name, address and phone everywhere from one record; area-specific copy; a 14-step GBP checklist (`SEO_GEO_AEO_STRATEGY.md` §6).
- [x] GEO and AEO: answer-first sections, short answers, sources, dates and review lines. No `llms.txt`, per Google's guidance.
- [ ] Search Console and GBP actions. *Owner, after launch (`DEPLOYMENT_CHECKLIST.md` §5).*

## Enquiries (no booking system)

- [x] Every "Book" leads to the Contact enquiry form; service pages preselect the topic.
- [x] Call, WhatsApp and Directions in the header and mobile action bar, the hero, and the Contact cards.
- [x] The form:
  - validation in the browser and on the server;
  - honeypot, minimum fill time, rate limits, duplicate protection and idempotent retries;
  - honest states for sending, received, "could not confirm", not sent and offline;
  - works without JavaScript;
  - tested against a signed local test inbox (`TESTING_REPORT.md` §2–3).
- [x] Never a false success. With no delivery configured, it says so (503, verified in the real runtime).
- [ ] **Live delivery witnessed at the clinic.** *Owner, after the Production secrets are set (`DEPLOYMENT_CHECKLIST.md` §5).*

## Performance

- [x] Targets met in the lab: mobile medians 97–100, desktop 100, LCP ≈ 0.8 s, CLS 0, 88–113 KB per page (`PERFORMANCE_REPORT.md`).
- [ ] Field Core Web Vitals, especially INP. *After launch.*

## Security and privacy

- [x] Headers: CSP with a hashed boot script, HSTS, frame denial, nosniff, Referrer-Policy, Permissions-Policy, COOP. No inline JS or CSS.
- [x] Secrets only in Cloudflare settings; `.dev.vars` git-ignored; example keys without values. No personal data in logs (tested).
- [x] Privacy notice; e-mail protected from obfuscation; no third-party widgets.
- [ ] External header scan of the live site. *After launch.*

## Accessibility (WCAG 2.2 AA)

- [x] axe-core 0 violations (22 pages × 2 widths); keyboard checks 12/12; contrast computed; target sizes measured.
- [ ] Screen-reader pass (VoiceOver, TalkBack) on real phones. *Recommended before or just after launch.*

## Analytics

- [x] GA4 in production builds only, deferred, with advertising features denied. Health pages are aliased, referrers cut to their origin, URL parameters stripped. 11/11 privacy checks pass (`TESTING_REPORT.md` §5).
- [x] Cookieless first-party counts of calls, WhatsApp, directions and enquiries. Enquiries carry a coarse "found us via" category.
- [x] Analytics failure can never block an enquiry or break the page (3/3 failure scenarios).
- [x] Measurement plan with KPIs, a neutral naming table, GA4 admin settings and 30/60-day reviews (`MEASUREMENT_PLAN.md`).
- [ ] GA4 admin settings applied. *Owner (`MEASUREMENT_PLAN.md` §3).*

## Release

- [x] Release gates in the build, covered by 8 tests. A dry run of a production release passes every check.
- [x] Deployment, verification and rollback steps written (`DEPLOYMENT_CHECKLIST.md`).
- [ ] Commit, push, pull request, merge, deploy. ***Only with the owner's explicit approval.***
