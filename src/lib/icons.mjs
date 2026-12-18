import { raw } from './html.mjs';

/**
 * Inline SVG icons (stroke, 24×24). Original simple geometry; the WhatsApp glyph follows the
 * public Simple Icons (CC0) shape. Always decorative (aria-hidden): the link/button text names the action.
 */
const stroke = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;

const paths = {
  phone: '<path d="M6.6 3.5h2.6l1.4 4.1-2 1.3a12.4 12.4 0 0 0 6.5 6.5l1.3-2 4.1 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  pin: '<path d="M12 21.2s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10.2" r="2.4"/>',
  directions: '<path d="M3.5 11.2 20.5 3.5l-7.7 17-2.1-7.2z"/>',
  clock: '<circle cx="12" cy="12" r="8.8"/><path d="M12 7.2V12l3.2 2"/>',
  calendar: '<rect x="3.8" y="5" width="16.4" height="15.2" rx="2.6"/><path d="M3.8 9.6h16.4M8.2 3.2v3.4M15.8 3.2v3.4"/>',
  mail: '<rect x="3.2" y="5.2" width="17.6" height="13.6" rx="2.4"/><path d="m3.8 7 8.2 6 8.2-6"/>',
  arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M9 7h8v8"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.6 4.4 4.4L19 7.4"/>',
  info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.2M12 7.8h.01"/>',
  alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.4M12 17h.01"/>',
  shield: '<path d="M12 3.2 5 6v5.6c0 4.4 3 7.8 7 9.2 4-1.4 7-4.8 7-9.2V6z"/><path d="m9 12 2.2 2.2L15.4 10"/>',
  user: '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.6 20.2a7.4 7.4 0 0 1 14.8 0"/>',
  graduation: '<path d="m2.8 9.2 9.2-4.4 9.2 4.4-9.2 4.4z"/><path d="M6.6 11v4.6c1.6 1.5 3.4 2.2 5.4 2.2s3.8-.7 5.4-2.2V11M21.2 9.2v5.2"/>',
  chat: '<path d="M20 12a7.6 7.6 0 0 1-11.3 6.7L4 20l1.3-4.4A7.6 7.6 0 1 1 20 12z"/>',
  book: '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5z"/><path d="M4.5 20.5V5.5M8.5 7.5h7"/>',
  sparkle: '<path d="M12 3.5 13.7 9l5.8 1.8-5.8 1.8L12 18l-1.7-5.4-5.8-1.8L10.3 9z"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 13.5v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6h5"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  youtube: '<rect x="2.8" y="5.6" width="18.4" height="12.8" rx="3.6"/><path d="m10.2 9.4 4.6 2.6-4.6 2.6z"/>',
};

const filled = {
  whatsapp: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41"/></svg>',
};

export const icon = (name, { className = '' } = {}) => {
  if (filled[name]) return raw(className ? filled[name].replace('<svg ', `<svg class="${className}" `) : filled[name]);
  const d = paths[name];
  if (!d) throw new Error(`Unknown icon: ${name}`);
  return raw(stroke(d, className ? ` class="${className}"` : ''));
};
