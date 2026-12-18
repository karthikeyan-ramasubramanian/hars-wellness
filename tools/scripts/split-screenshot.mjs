#!/usr/bin/env node
/** Splits a tall full-page screenshot into viewable segments: node scripts/split-screenshot.mjs <file> <segmentHeight> <outPrefix> */
import sharp from 'sharp';

const [,, file, seg = '1300', outPrefix] = process.argv;
const { width, height } = await sharp(file).metadata();
const h = Number(seg);
let i = 0;
for (let top = 0; top < height; top += h) {
  await sharp(file).extract({ left: 0, top, width, height: Math.min(h, height - top) }).toFile(`${outPrefix}-${String(i).padStart(2, '0')}.png`);
  i += 1;
}
console.log(`${file}: ${width}x${height} → ${i} segments`);
