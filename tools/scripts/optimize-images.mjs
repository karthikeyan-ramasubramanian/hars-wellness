#!/usr/bin/env node
/**
 * Generates optimised, responsive images and icons from the authentic masters in src/originals/.
 * Output is committed to src/static/img/ so the production build needs no image tooling.
 *
 *   cd tools && npm run images
 *
 * Optional: FONTCONFIG_FILE pointing at a fontconfig file that exposes Figtree + Newsreader TTFs
 * renders the social preview text in the brand fonts (falls back to system sans/serif otherwise).
 */
import sharp from 'sharp';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const src = (f) => path.join(root, 'src/originals', f);
const outDir = path.join(root, 'src/static/img');
await mkdir(outDir, { recursive: true });
const out = (f) => path.join(outDir, f);
const IVORY = { r: 250, g: 247, b: 240, alpha: 1 };
const log = [];
const note = async (file) => {
  const { size } = await stat(out(file));
  log.push(`${file}\t${(size / 1024).toFixed(1)} KB`);
};

// 1. Practitioner portrait (861×1080, 4:5) — responsive AVIF/WebP + JPEG fallback.
const portrait = src('dr-thamaraiselvi-portrait.webp');
for (const w of [360, 540, 720, 861]) {
  const base = sharp(portrait).resize({ width: w, withoutEnlargement: true });
  await base.clone().avif({ quality: 52, effort: 7 }).toFile(out(`dr-thamaraiselvi-${w}.avif`));
  await base.clone().webp({ quality: 80, effort: 6 }).toFile(out(`dr-thamaraiselvi-${w}.webp`));
  await note(`dr-thamaraiselvi-${w}.avif`); await note(`dr-thamaraiselvi-${w}.webp`);
}
await sharp(portrait).resize({ width: 720 }).jpeg({ quality: 80, mozjpeg: true }).toFile(out('dr-thamaraiselvi-720.jpg'));
await note('dr-thamaraiselvi-720.jpg');

// Square head-and-shoulders crop for avatars / bylines.
const crop = { left: 200, top: 30, width: 460, height: 460 };
for (const w of [96, 192, 384]) {
  const base = sharp(portrait).extract(crop).resize(w, w);
  await base.clone().avif({ quality: 55, effort: 7 }).toFile(out(`dr-thamaraiselvi-square-${w}.avif`));
  await base.clone().webp({ quality: 82 }).toFile(out(`dr-thamaraiselvi-square-${w}.webp`));
  await note(`dr-thamaraiselvi-square-${w}.webp`);
}

// 2. Logo — trimmed, sized for a 52–60 px tall header at 2× and 3×.
const logoTrim = await sharp(src('hars-wellness-logo.png')).trim({ threshold: 10 }).png().toBuffer();
const logoMeta = await sharp(logoTrim).metadata();
log.push(`logo trimmed ${logoMeta.width}x${logoMeta.height} ratio ${(logoMeta.width / logoMeta.height).toFixed(4)}`);
for (const h of [120, 180]) {
  await sharp(logoTrim).resize({ height: h }).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(out(`hars-wellness-logo-${h}.png`));
  // No WebP: for this flat-colour logo the palette PNG is less than half the size of a lossless-quality WebP.
  await note(`hars-wellness-logo-${h}.png`);
}
// Large logo for structured data (Google recommends ≥112×112) and the 404/print view.
await sharp(logoTrim).resize({ width: 600 }).png({ compressionLevel: 9, palette: true }).toFile(out('hars-wellness-logo-600.png'));
await note('hars-wellness-logo-600.png');

// 3. Symbol → favicons and app icons (square, padded).
// The standalone symbol master has an opaque white background, so cut the symbol from the transparent logo instead.
// The wordmark's rule line starts inside that crop (trimmed y≈425–433, x≥776), so erase it with a dest-out mask.
const symCrop = await sharp(logoTrim).extract({ left: 0, top: 0, width: 815, height: logoMeta.height }).png().toBuffer();
const eraser = await sharp({ create: { width: 39, height: 12, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } }).png().toBuffer();
const symTrim = await sharp(await sharp(symCrop).composite([{ input: eraser, left: 776, top: 423, blend: 'dest-out' }]).png().toBuffer()).trim({ threshold: 10 }).png().toBuffer();
const square = async (size, pad, bg) => {
  const inner = Math.round(size * (1 - pad * 2));
  const sym = await sharp(symTrim).resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bg || { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: sym, gravity: 'center' }]).png({ compressionLevel: 9 }).toBuffer();
};
await writeFile(out('favicon-32.png'), await square(32, 0.02));
await writeFile(out('favicon-48.png'), await square(48, 0.02));
await writeFile(out('apple-touch-icon.png'), await square(180, 0.12, IVORY));
await writeFile(out('icon-192.png'), await square(192, 0.1, IVORY));
await writeFile(out('icon-512.png'), await square(512, 0.1, IVORY));
await writeFile(out('icon-maskable-512.png'), await square(512, 0.2, IVORY));
for (const f of ['favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) await note(f);
// SVG-free favicon.ico containing PNG-compressed 32×32 and 48×48 images.
const ico = (images) => {
  const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const dirs = []; const datas = [];
  for (const { size, data } of images) {
    const d = Buffer.alloc(16);
    d.writeUInt8(size >= 256 ? 0 : size, 0); d.writeUInt8(size >= 256 ? 0 : size, 1); d.writeUInt8(0, 2); d.writeUInt8(0, 3);
    d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(data.length, 8); d.writeUInt32LE(offset, 12);
    offset += data.length; dirs.push(d); datas.push(data);
  }
  return Buffer.concat([header, ...dirs, ...datas]);
};
await writeFile(out('favicon.ico'), ico([{ size: 32, data: await square(32, 0.02) }, { size: 48, data: await square(48, 0.02) }]));
await note('favicon.ico');

// 4. Social preview (1200×630): ivory card, logo, short identity line, portrait on the right.
const W = 1200, H = 630;
const portraitPanel = await sharp(portrait).resize({ width: 430, height: 630, fit: 'cover', position: 'top' }).toBuffer();
const logoForOg = await sharp(logoTrim).resize({ width: 520 }).png().toBuffer();
const text = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="#FAF7F0"/>
  <rect x="770" y="0" width="430" height="${H}" fill="#F2ECE0"/>
  <text x="80" y="330" font-family="'Newsreader 48pt', serif" font-weight="500" font-size="46" fill="#16393A">Naturopathy and aesthetic care</text>
  <text x="80" y="392" font-family="'Newsreader 48pt', serif" font-weight="500" font-size="46" fill="#16393A">in Pallikaranai, Chennai</text>
  <rect x="80" y="440" width="64" height="3" fill="#93B03E"/>
  <text x="80" y="500" font-family="'Figtree', sans-serif" font-weight="500" font-size="26" fill="#33504F">Dr. Thamaraiselvi P (BNYS, DCC)</text>
  <text x="80" y="542" font-family="'Figtree', sans-serif" font-weight="500" font-size="26" fill="#33504F">+91 84383 59528 · Mon-Sat 9 am-8 pm</text>
</svg>`;
await sharp(Buffer.from(text))
  .composite([
    { input: logoForOg, left: 80, top: 70 },
    { input: portraitPanel, left: 770, top: 0 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(out('og-hars-wellness.jpg'));
await note('og-hars-wellness.jpg');

console.log(log.join('\n'));
