#!/usr/bin/env node
// Checks every PNG the manifest expects:
//   - is it there yet?            (missing files are progress, not errors)
//   - right canvas size?
//   - every opaque pixel an exact palette colour?
//   - alpha only 0 or 255?
// Also flags PNGs in assets/ that the manifest doesn't know about.
//
//   npm run check:assets              all tiers
//   npm run check:assets -- --tier 1  one tier
//
// Exits 1 if any existing file breaks a rule.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { COLORS } from './palette.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(ROOT, 'assets/manifest.json'), 'utf8'));
const tierArg = process.argv.indexOf('--tier');
const onlyTier = tierArg > -1 ? Number(process.argv[tierArg + 1]) : null;

const palette = new Set(COLORS.map(({ rgb }) => rgb.join(',')));

function checkPng(path, [w, h]) {
  const problems = [];
  let png;
  try {
    png = PNG.sync.read(readFileSync(path));
  } catch (e) {
    return [`not a readable PNG (${e.message})`];
  }
  if (png.width !== w || png.height !== h) problems.push(`size ${png.width}x${png.height}, expected ${w}x${h}`);
  let softAlpha = 0;
  const offPalette = new Set();
  for (let i = 0; i < png.data.length; i += 4) {
    const a = png.data[i + 3];
    if (a !== 0 && a !== 255) softAlpha++;
    if (a === 0) continue;
    const key = `${png.data[i]},${png.data[i + 1]},${png.data[i + 2]}`;
    if (!palette.has(key)) offPalette.add(key);
  }
  if (softAlpha) problems.push(`${softAlpha} semi-transparent pixels`);
  if (offPalette.size) {
    const sample = [...offPalette].slice(0, 3).map((k) => `rgb(${k})`).join(', ');
    problems.push(`${offPalette.size} off-palette colours (e.g. ${sample})`);
  }
  return problems;
}

const expected = new Set();
const present = [];
const errors = [];
const byTier = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
const toRedraw = []; // files that are still the version an asset's `redraw` replaces
const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

for (const asset of manifest.assets) {
  for (const job of asset.jobs) {
    for (const file of job.files) {
      expected.add(file);
      if (onlyTier && asset.tier !== onlyTier) continue;
      byTier[asset.tier][1]++;
      const path = join(ROOT, file);
      if (!existsSync(path)) continue;
      const stale = asset.redraw && sha256(path) === asset.redraw.replaces;
      // The game shows the old version until the new one lands, unless the redraw says to
      // hide it (the old one is wrong, not just older: it has the game's old name on it).
      if (!(stale && asset.redraw.hide)) present.push(file);
      if (stale) {
        toRedraw.push(`${file}: ${asset.redraw.why}${asset.redraw.hide ? ' (hidden from the game until then)' : ''}`);
        continue;
      }
      byTier[asset.tier][0]++;
      const problems = checkPng(path, asset.canvas);
      if (problems.length) errors.push(`${file}: ${problems.join('; ')}`);
    }
  }
}

// Unknown PNGs under assets/ (palette swatch excluded)
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const unknown = walk(join(ROOT, 'assets'))
  .filter((p) => p.endsWith('.png'))
  .map((p) => relative(ROOT, p).split('\\').join('/'))
  .filter((p) => !expected.has(p) && !p.startsWith('assets/palette/'));

// The game only requests PNGs on this list, so missing art costs no 404s.
if (!onlyTier) writeFileSync(join(ROOT, 'assets/present.json'), `${JSON.stringify(present.sort(), null, 1)}\n`);

for (const [tier, [done, total]] of Object.entries(byTier)) {
  if (!total) continue;
  const pct = Math.round((done / total) * 100);
  const bar = '#'.repeat(Math.round(pct / 5)).padEnd(20, '.');
  console.log(`Tier ${tier}  [${bar}] ${String(done).padStart(3)} / ${total}  (${pct}%)`);
}
if (toRedraw.length) {
  console.log(`\n${toRedraw.length} file(s) to redraw (still the old version; counted as not done):`);
  toRedraw.forEach((t) => console.log(`  ${t}`));
}
if (unknown.length) {
  console.log(`\n${unknown.length} PNG(s) not in the manifest (check the file name):`);
  unknown.forEach((u) => console.log(`  ${u}`));
}
if (errors.length) {
  console.log(`\n${errors.length} file(s) break the rules:`);
  errors.forEach((e) => console.log(`  ${e}`));
  process.exit(1);
}
console.log('\nEvery existing file passes.');
