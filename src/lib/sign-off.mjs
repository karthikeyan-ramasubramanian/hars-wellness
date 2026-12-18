import { practitioner } from '../site.config.mjs';

/**
 * Who signed a page off, as recorded in src/data/review.mjs.
 * The practitioner is named as reviewer only when the approval is recorded in the practitioner's name,
 * so the site can never claim a clinical review that did not happen. (The production build also refuses
 * a clinical approval recorded by anyone else.) Release dry runs record `by: 'DRY RUN'`, which is shown as such.
 */
export const DRY_RUN_REVIEWER = 'DRY RUN';

export const signOff = (ctx, page) => {
  const r = ctx.review(page) || {};
  const approved = r.status === 'approved' && Boolean(r.on);
  return {
    approved,
    on: approved ? r.on : null,
    by: approved ? r.by : null,
    byPractitioner: approved && r.by === practitioner.name,
    simulated: approved && r.by === DRY_RUN_REVIEWER,
  };
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2027-01-05" → "5 January 2027" */
export const formatDate = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
