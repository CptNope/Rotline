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
    assert.equal(g >>> 0, r.buf[i] >>> 0, `glow and frame differ at ${i}`);
    assert.ok(FULLBRIGHT.has(g >>> 0), `glow pixel ${i} is not a fullbright colour`);
  }
  assert.ok(lit > 100, `expected the ceiling lights to glow, got ${lit} pixels`);
});

test('every video preset is in the cycle order and has its settings', () => {
  assert.deepEqual([...PRESET_ORDER].sort(), Object.keys(PRESETS).sort());
  for (const p of Object.values(PRESETS)) for (const k of ['sharp', 'integer', 'bloom', 'scan', 'vignette']) assert.ok(k in p);
});
