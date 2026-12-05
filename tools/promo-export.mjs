#!/usr/bin/env node
// Makes the finished promo images at platform size: npm run promo:export
//
//   - pixel-art jobs (generate, derive): takes the finished master in promo/master/<id>.png,
//     checks it's exactly the job's canvas and only uses game palette colours, and scales it
//     up by the job's whole-number factor with nearest-neighbour into promo/out/<id>.png;
//   - export jobs: scales existing game art (the logo, the portrait) the same way.
// Masters that don't exist yet are listed, not errors.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { COLORS } from './palette.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { jobs } = JSON.parse(readFileSync(join(ROOT, 'promo/manifest.json'), 'utf8'));
const palette = new Set(COLORS.map(({ rgb }) => rgb.join()));

function upscale(src, scale, background) {
  const out = new PNG({ width: src.width * scale, height: src.height * scale });
  const bg = background ? [1, 3, 5].map((o) => parseInt(background.slice(o, o + 2), 16)) : null;
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
    const s = (((y / scale) | 0) * src.width + ((x / scale) | 0)) * 4, d = (y * out.width + x) * 4;
    const a = src.data[s + 3];
    if (bg && a < 128) { out.data[d] = bg[0]; out.data[d + 1] = bg[1]; out.data[d + 2] = bg[2]; out.data[d + 3] = 255; continue; }
    out.data[d] = src.data[s]; out.data[d + 1] = src.data[s + 1]; out.data[d + 2] = src.data[s + 2]; out.data[d + 3] = a < 128 ? 0 : 255;
  }
  return out;
}

const made = [], missing = [], wrong = [];
for (const j of jobs) {
  const from = j.kind === 'export' ? j.from : j.master;
  if (!from || (j.kind !== 'export' && !j.canvas)) continue;
  if (!existsSync(join(ROOT, from))) { missing.push(`${j.id} (${from})`); continue; }
  const src = PNG.sync.read(readFileSync(join(ROOT, from)));
  if (j.canvas && (src.width !== j.canvas[0] || src.height !== j.canvas[1])) { wrong.push(`${j.id}: ${src.width}×${src.height}, expected ${j.canvas.join('×')}`); continue; }
  if (j.canvas) {
    let off = 0;
    for (let i = 0; i < src.data.length; i += 4) if (src.data[i + 3] >= 128 && !palette.has(`${src.data[i]},${src.data[i + 1]},${src.data[i + 2]}`)) off++;
    if (off) { wrong.push(`${j.id}: ${off} pixels aren't game palette colours`); continue; }
  }
  const out = upscale(src, j.scale, j.background);
  mkdirSync(dirname(join(ROOT, j.file)), { recursive: true });
  writeFileSync(join(ROOT, j.file), PNG.sync.write(out));
  made.push(`${j.file} (${out.width}×${out.height})`);
}
console.log(`Made ${made.length}:${made.map((m) => `\n  ${m}`).join('')}`);
if (wrong.length) console.log(`\nFix ${wrong.length}:${wrong.map((m) => `\n  ${m}`).join('')}`);
if (missing.length) console.log(`\nNot made yet: ${missing.length} masters (see docs/PROMO_PROMPTS.md).`);
process.exit(wrong.length ? 1 : 0);
