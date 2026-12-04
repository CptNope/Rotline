import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FULLBRIGHT } from '../src/engine/color.js';
import { PRESETS, PRESET_ORDER } from '../src/engine/present.js';
import { Renderer } from '../src/engine/renderer.js';
import { World } from '../src/game/world.js';
import { placeholderAssets, readJson } from './helpers.mjs';

test('the glow layer holds fullbright pixels only, matching the frame', () => {
  const w = new World(placeholderAssets(), readJson('levels/z1_main_street.json'), { god: true });
  Object.assign(w.player, { x: 8, y: 6.5, angle: Math.PI, pitch: 45 }); // looking up at the shop lights
  const r = new Renderer();
  r.render(w);
  let lit = 0;
  for (let i = 0; i < r.glow.length; i++) {
    const g = r.glow[i];
    if (!g) continue;
    lit++;
    assert.equal(g >>> 0, r.view[i] >>> 0, `glow and frame differ at ${i}`);
    assert.ok(FULLBRIGHT.has(g >>> 0), `glow pixel ${i} is not a fullbright colour`);
  }
  assert.ok(lit > 100, `expected the ceiling lights to glow, got ${lit} pixels`);
});

test('every video preset is in the cycle order and has its settings', () => {
  assert.deepEqual([...PRESET_ORDER].sort(), Object.keys(PRESETS).sort());
  for (const p of Object.values(PRESETS)) for (const k of ['sharp', 'integer', 'bloom', 'scan', 'vignette']) assert.ok(k in p);
});

test('render scale: the same picture with more pixels, the HUD layer stays 384 x 216', () => {
  const w = new World(placeholderAssets(), readJson('levels/z1_main_street.json'), { god: true });
  Object.assign(w.player, { x: 8, y: 6.5, angle: 0.4, pitch: 10 });
  const one = new Renderer(1);
  one.render(w);
  for (const s of [2, 3]) {
    const r = new Renderer(s);
    r.render(w);
    assert.equal(r.view.length, 384 * s * 184 * s);
    assert.equal(r.buf.length, 384 * 216);
    assert.ok(r.buf.every((c) => c === 0), 'the HUD layer starts transparent');
    // Each scale-1 pixel should appear within one scale-1 pixel of the same spot (texel sampling
    // and per-row shading shift by a fraction of a pixel, so exact matches are ~80-90%).
    let near = 0, n = 0;
    for (let y = 2; y < 184; y += 3) {
      for (let x = 2; x < 384; x += 3) {
        n++;
        const c = one.view[y * 384 + x], cy = y * s + (s >> 1), cx = x * s + (s >> 1);
        let found = false;
        for (let dy = -s; dy <= s && !found; dy++) {
          for (let dx = -s; dx <= s && !found; dx++) {
            const yy = cy + dy, xx = cx + dx;
            found = yy >= 0 && yy < r.vh && xx >= 0 && xx < r.vw && r.view[yy * r.vw + xx] === c;
          }
        }
        if (found) near++;
      }
    }
    assert.ok(near / n > 0.97, `scale ${s}: only ${Math.round((100 * near) / n)}% of pixels line up with scale 1`);
  }
});

test('flickering lights are lit almost all the time, blink briefly, and not in step', async () => {
  const { flickerFrame } = await import('../src/engine/assets.js');
  const frames = (seed) => Array.from({ length: 1200 }, (_, i) => flickerFrame(i / 12, seed, 2)); // 100 s
  const a = frames(10), b = frames(11);
  const off = a.filter((f) => f === 1).length / a.length;
  assert.ok(off > 0.02 && off < 0.09, `off ${Math.round(off * 100)}% of the time`);
  assert.notDeepEqual(a, b, 'neighbouring cells flicker independently');
});
