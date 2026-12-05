#!/usr/bin/env node
// Generate a Scavenge floor from the command line and print it as a map:
//
//   npm run procgen -- --zone Z3 --seed K7Q2M9 --depth 2
//   npm run procgen -- --zone Z1 --seed TEST --out floor.json   (save it; open it in the editor)
//   npm run procgen -- --sweep 200                               (that many seeds per zone and depth: failures and timings)

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatLevel } from '../src/editor/model.js';
import { Level } from '../src/engine/level.js';
import { generateFloor, generatorContext } from '../src/procgen/generate.js';
import { ZONES } from '../src/procgen/kits.js';
import { ROOT } from './hd-lib.mjs';

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : fallback; };
const context = generatorContext(JSON.parse(readFileSync(join(ROOT, 'assets/manifest.json'), 'utf8')));

if (arg('sweep')) {
  const n = Number(arg('sweep'));
  let fails = 0, worst = 0, total = 0, count = 0;
  for (const zone of ZONES) for (let depth = 1; depth <= 6; depth++) for (let i = 0; i < n; i++) {
    const t0 = performance.now();
    try { generateFloor({ seed: `S${i}`, zone, depth, context }); } catch (e) { fails++; console.log(zone, depth, `S${i}`, e.message); }
    const ms = performance.now() - t0; total += ms; count++; worst = Math.max(worst, ms);
  }
  console.log(`${count} floors, ${fails} failed; ${(total / count).toFixed(1)} ms average, ${worst.toFixed(0)} ms worst`);
  process.exit(fails ? 1 : 0);
}

const json = generateFloor({ seed: arg('seed', 'TEST'), zone: arg('zone', 'Z1'), depth: Number(arg('depth', 1)), context });
if (arg('out')) { writeFileSync(arg('out'), formatLevel(json) + '\n'); console.log(`Wrote ${arg('out')}`); }
const l = new Level(json);
const map = [];
for (let y = 0; y < l.h; y++) {
  const row = [];
  for (let x = 0; x < l.w; x++) {
    const w = l.walls[y * l.w + x];
    row.push(w === 'int_door_exit' ? 'E' : w ? '#' : l.ceilings[y * l.w + x] ? '.' : ',');
  }
  map.push(row);
}
const mark = (t, c) => { map[Math.floor(t.y)][Math.floor(t.x)] = c; };
for (const t of json.things) {
  const k = t.type;
  if (k === 'ed_player_start') mark(t, '@');
  else if (k === 'int_secret_crack') mark(t, 'S');
  else if (/^int_door_(red|blue|yellow)/.test(k)) mark(t, k[9].toUpperCase());
  else if (k.startsWith('int_door')) mark(t, 'D');
  else if (k.startsWith('pkp_key')) mark(t, 'k');
  else if (k.startsWith('enm_')) mark(t, 'z');
  else if (k.startsWith('wpk_')) mark(t, 'W');
  else if (k.startsWith('pkp_')) mark(t, '+');
  else if (k.startsWith('prp_')) mark(t, context.blocking.has(k) ? 'o' : '~');
  else if (k === 'ed_spawner') mark(t, '!');
}
console.log(map.map((r) => r.join('')).join('\n'));
const n = (p) => json.things.filter((t) => p(t.type)).length;
console.log(`\n${json.name} (seed ${json.scavenge.seed}, attempt ${json.scavenge.attempt}): ${json.size.join(' x ')}, ${n((t) => t.startsWith('enm_'))} enemies, ${n((t) => t.startsWith('pkp_') || t.startsWith('wpk_'))} items, ${n((t) => t.startsWith('prp_'))} props`);
console.log('@ start  E exit  R/B/Y keycard door  k key  S secret  D door  z enemy  + item  W weapon  o prop  , open sky');
