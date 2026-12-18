# Redesign screenshots (18 Dec 2026)

- **What:** the redesigned site, captured by `tools/scripts/capture.mjs` in Chrome.
  - Home and Contact at 360, 390, 430, 768, 1024, 1440 and 1920 px (first screen).
  - Full pages at 390 and 1440 px for Home, Contact, Naturopathy, PCOS lifestyle support, Manual facial lifting, FAQ, the PCOS guide, the doctor profile and the 404 page.
- **Build:** a *production-mode* build made by `tools/scripts/release-dry-run.mjs`. Every page except Testimonials was marked approved **in a temporary copy only**, so there is no draft banner.
- **Honest labelling:** clinical pages read "Reviewed by DRY RUN". That is the simulated sign-off. A real release names the doctor only after the doctor approves the page.
- **Captured with third-party requests blocked**, so no analytics hits were sent. `diagnostics.json` therefore lists the blocked gtag.js request as a failure. The checks found no horizontal overflow at any width, exactly one H1 per page, and no other console errors (the 404 page logs its own expected 404).
- Converted to WebP to keep the repository small. Baseline captures of the old site are in `../baseline/`.
- **Re-captured later on 18 Dec 2026** after the owner asked for the footer disclaimer and the safety notes to be removed. The images show the site without them.
- **Re-captured again** after the owner asked for every em dash and en dash to be replaced. The images show the current wording, with hyphens in ranges such as "Mon-Sat, 9 am - 8 pm".
