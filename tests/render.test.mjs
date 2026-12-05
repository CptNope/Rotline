import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { Renderer } from '../src/engine/renderer.js';
import { Hud } from '../src/game/hud.js';
import { World } from '../src/game/world.js';
import { placeholderAssets, readJson, ROOT, seeded } from './helpers.mjs';

// Renders a fixed copy of a level (tests/fixtures/render_level.json, not the live one, so
// editing levels never breaks this) from fixed viewpoints and compares checksums of the
// pixels with ones recorded from the reference renderer. It catches an optimisation that
// changes the picture. If a change to the picture is intended, rerun with
// UPDATE_GOLDEN=1 npm test and commit tests/golden/render-fixture.json.
const GOLDEN = join(ROOT, 'tests/golden/render-fixture.json');

function renderHashes() {
  const json = readJson('tests/fixtures/render_level.json');
  const out = {};
  for (const scale of [1, 2]) {
    const realRandom = Math.random;
    Math.random = seeded(7); // props and the HUD face use Math.random
    try {
      const w = new World(placeholderAssets(), json, { god: true, rand: seeded(1) });
      w.time = 12.34;
      const r = new Renderer(scale), hud = new Hud();
      const open = [];
      for (let y = 1; y < w.level.h - 1; y++) for (let x = 1; x < w.level.w - 1; x++) if (!w.level.blocks(x, y)) open.push([x + 0.5, y + 0.5]);
      for (let i = 0; i < 12; i++) {
        const [x, y] = open[Math.floor(((i + 0.5) / 12) * open.length)];
        Object.assign(w.player, { x, y, angle: (i * 2.399) % (Math.PI * 2), pitch: ((i % 5) - 2) * 15 });
        r.render(w);
        hud.draw(r, w, 0);
        const h = createHash('sha1').update(new Uint8Array(r.view.buffer)).update(new Uint8Array(r.glow.buffer)).update(new Uint8Array(r.buf.buffer));
        out[`${scale}x/${i}`] = h.digest('hex').slice(0, 16);
      }
    } finally {
      Math.random = realRandom;
    }
  }
  return out;
}

test('the renderer draws exactly the reference picture (view, glow and HUD layers)', () => {
  const got = renderHashes();
  if (process.env.UPDATE_GOLDEN || !existsSync(GOLDEN)) {
    writeFileSync(GOLDEN, JSON.stringify(got, null, 1) + '\n');
    return;
  }
  const want = JSON.parse(readFileSync(GOLDEN, 'utf8'));
  const changed = Object.keys(want).filter((k) => want[k] !== got[k]);
  assert.deepEqual(changed, [], `pixels changed in ${changed.join(', ')}`);
});
