# Documentation index

Start with **PROJECT_STATUS.md**: where things stand, the decisions made, and what is next.

| Document | What it answers |
|---|---|
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | Current state, decisions log, open items, how to run locally |
| [FINAL_REPORT.md](FINAL_REPORT.md) | The 26-part final report: what was found, built, verified, and what is still pending (and on whom) |
| [PROJECT_AUDIT.md](PROJECT_AUDIT.md) | What was wrong with the previous site and why enquiries stopped (evidence and baselines) |
| [ISSUE_TRACKER.md](ISSUE_TRACKER.md) | Every issue found (HW-001…HW-042), its fix and its verification status |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Architecture and phases |
| [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) | Done and not done, item by item, with evidence |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Colours (with contrast ratios), type, spacing, components, accessibility rules |
| [CONTENT_MAPPING.md](CONTENT_MAPPING.md) | Where every piece of client content went: FAQs, AI-search questions, image ideas, articles ([content-map.md](content-map.md) points here) |
| [CLINICAL_REVIEW.md](CLINICAL_REVIEW.md) | **For Dr. Thamaraiselvi P**: how to sign off, questions per page, sources, source gaps, removed claims |
| [SEO_GEO_AEO_STRATEGY.md](SEO_GEO_AEO_STRATEGY.md) | Search intent per page, structured data, AI-search readiness, **Google Business Profile checklist** |
| [URL_REDIRECT_MAPPING.md](URL_REDIRECT_MAPPING.md) | Old URL → new URL, title, H1, links, redirect status ([routes.md](routes.md) points here) |
| [MEASUREMENT_PLAN.md](MEASUREMENT_PLAN.md) | How to tell whether enquiries recover: KPIs, privacy-safe analytics, GA4 settings, 30/60-day reviews |
| [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md) | Lighthouse before and after (lab), what made it fast, what to re-measure live |
| [TESTING_REPORT.md](TESTING_REPORT.md) | Every test suite, its result, bugs found, what was not tested |
| [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) | **For the owner**: confirmations, Cloudflare settings, release steps, post-launch checks, rollback |

**Evidence** (`evidence/`):
- `baseline/`: the old site;
- `redesign/`: the new site, production-mode build;
- Lighthouse JSON before and after;
- `a11y.json`, `form-e2e.json`, `ga-privacy.json`, `analytics-failure.json`.

All evidence is local lab evidence from 18 Dec 2026. **Nothing has been verified on the live site, because nothing has been deployed.**
