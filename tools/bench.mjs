// Performance benchmark: `npm run bench`. Before optimising, `npm run bench -- --save`
// records checksums of every frame; afterwards `npm run bench -- --check` says whether any
// pixel changed (they're kept in .bench-checksums.json, which git ignores).
// `-- --quick` renders fewer frames.
//
// For every level in levels/index.json it renders a fixed set of viewpoints at render
// scales 1-3 and times Renderer.render + Hud.draw, then runs the world simulation with
// every enemy awake and times World.update. Placeholder art keeps it deterministic, so
// the checksums prove an optimisation didn't change a single pixel.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { TICK } from '../src/config.js';
import { Renderer } from '../src/engine/renderer.js';
import { Hud } from '../src/game/hud.js';
import { World } from '../src/game/world.js';
import { NO_INPUT, placeholderAssets, readJson, ROOT, seeded } from '../tests/helpers.mjs';

const args = new Set(process.argv.slice(2));
const QUICK = args.has('--quick');
const GOLDEN = join(ROOT, '.bench-checksums.json');
const assets = placeholderAssets();
const levels = readJson('levels/index.json');

/** Up to n open cells spread through the level, each with a few headings. */
function viewpoints(json, n) {
  const w = new World(assets, json, { god: true });
  const open = [];
  for (let y = 1; y < w.level.h - 1; y++) for (let x = 1; x < w.level.w - 1; x++) if (!w.level.blocks(x, y)) open.push([x + 0.5, y + 0.5]);
  const out = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = open[Math.floor(((i + 0.5) / n) * open.length)];
    out.push({ x, y, angle: (i * 2.399) % (Math.PI * 2), pitch: ((i % 5) - 2) * 15 });
  }
  return out;
}

const results = { render: {}, update: {}, checksums: {} };
const fmt = (ms) => ms.toFixed(2).padStart(6);

for (const entry of levels) {
  const json = readJson(entry.file);
  const views = viewpoints(json, QUICK ? 8 : 24);
  results.render[entry.id] = {};
  for (const scale of [1, 2, 3]) {
    Math.random = seeded(7); // props and the HUD face use Math.random; fix it so frames repeat exactly
    const w = new World(assets, json, { god: true, rand: seeded(1) });
    w.time = 12.34; // a fixed animation phase
    const r = new Renderer(scale), hud = new Hud();
    const hash = createHash('sha1');
    // warm up
    for (const v of views.slice(0, 3)) { Object.assign(w.player, v); r.render(w); }
    const t0 = performance.now();
    const reps = QUICK ? 1 : 3;
    for (let k = 0; k < reps; k++) {
      for (const v of views) {
        Object.assign(w.player, v);
        r.render(w);
        hud.draw(r, w, 0);
        if (k === 0) { hash.update(new Uint8Array(r.view.buffer)); hash.update(new Uint8Array(r.buf.buffer)); }
      }
    }
    const ms = (performance.now() - t0) / (views.length * reps);
    results.render[entry.id][scale] = ms;
    results.checksums[`${entry.id}@${scale}`] = hash.digest('hex').slice(0, 16);
  }
  // Simulation: everything awake and hunting the (invincible) player.
  Math.random = seeded(8);
  const w = new World(assets, json, { god: true, rand: seeded(2) });
  for (const t of w.things) if (t.wake) t.wake(w);
  const ticks = QUICK ? 120 : 600;
  for (let i = 0; i < 30; i++) w.update(TICK, NO_INPUT);
  const t0 = performance.now();
  for (let i = 0; i < ticks; i++) w.update(TICK, { ...NO_INPUT, fire: i % 10 === 0, firePressed: i % 10 === 0 });
  results.update[entry.id] = { ms: (performance.now() - t0) / ticks, things: w.things.length };
}

console.log('render + HUD, ms per frame        1x      2x      3x   | update ms/tick (things)');
for (const entry of levels) {
  const r = results.render[entry.id], u = results.update[entry.id];
  console.log(`${entry.id.padEnd(20)}         ${fmt(r[1])}  ${fmt(r[2])}  ${fmt(r[3])}   |  ${fmt(u.ms)} (${u.things})`);
}

if (args.has('--save')) {
  writeFileSync(GOLDEN, JSON.stringify(results.checksums, null, 1) + '\n');
  console.log(`saved ${Object.keys(results.checksums).length} checksums to .bench-checksums.json`);
}
if (args.has('--check')) {
  const want = existsSync(GOLDEN) ? JSON.parse(readFileSync(GOLDEN, 'utf8')) : {};
  const diff = Object.keys(results.checksums).filter((k) => want[k] !== results.checksums[k]);
  console.log(diff.length ? `CHANGED: ${diff.join(', ')}` : 'checksums: identical');
  if (diff.length) process.exitCode = 1;
}
