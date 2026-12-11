import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Level } from '../src/engine/level.js';
import { castRay, lineOfSight } from '../src/engine/raycast.js';
import { Renderer } from '../src/engine/renderer.js';
import { Texture } from '../src/engine/texture.js';
import { World } from '../src/game/world.js';
import { miniLevel, placeholderAssets } from './helpers.mjs';

// A see-through wall (the chain-link fence, tex_z2_fence) is drawn with what's behind it
// showing through its clear texels, but it still stops shots, sight and bodies.

const RED = 0xff0000ff, GREEN = 0xff00ff00, BLUE = 0xffff0000; // 0xAABBGGRR

function fenceLevel(things = []) {
  const json = miniLevel([
    '#########',
    '#...F...#',
    '#########',
  ], { things: [{ type: 'ed_player_start', x: 1.5, y: 1.5, angle: 0 }, ...things] });
  json.walls.legend.F = 'tex_z2_fence';
  json.floors.legend.F = 'flr_conc';
  json.ceilings.legend.F = 'cel_conc';
  return json;
}

const fence = { see: (id) => id === 'tex_z2_fence', layers: [], max: 4 };

test('gameplay rays stop at a see-through wall; the renderer\'s ray goes on to the wall behind', () => {
  const l = new Level(fenceLevel());
  const hit = castRay(l, 1.5, 1.5, 1, 0);
  assert.equal(hit.id, 'tex_z2_fence');
  assert.equal(lineOfSight(l, 1.5, 1.5, 6.5, 1.5), false);
  assert.ok(l.blocks(4, 1));
  fence.layers.length = 0;
  const far = castRay(l, 1.5, 1.5, 1, 0, 64, fence);
  assert.equal(far.cellX, 8);
  assert.ok(Math.abs(far.dist - 6.5) < 1e-9);
  assert.equal(fence.layers.length, 1);
  assert.equal(fence.layers[0].cellX, 4);
  assert.ok(Math.abs(fence.layers[0].dist - 2.5) < 1e-9);
});

/** Placeholders, except a fence of red bars with clear gaps, a green wall and a blue barrel. */
function assets() {
  const a = placeholderAssets();
  const tex = (w, h, f) => {
    const t = new Texture(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) t.data[y * w + x] = f(x, y);
    return t.finalize();
  };
  a.textures.set(a.job('tex_z2_fence').files[0], tex(64, 64, (x) => ((x >> 3) % 2 ? RED : 0)));
  a.textures.set(a.job('tex_z0_conc_a').files[0], tex(64, 64, () => GREEN));
  a.textures.set(a.job('prp_barrel').files[0], tex(64, 64, () => BLUE));
  return a;
}

const dominant = (c) => {
  const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
  return r > g && r > b ? 'red' : g > r && g > b ? 'green' : b > r && b > g ? 'blue' : 'other';
};

test('the wall behind a see-through wall shows through its gaps, and its bars hide sprites behind it', () => {
  const w = new World(assets(), fenceLevel([{ type: 'prp_barrel', x: 6.5, y: 1.5 }]), { god: true });
  Object.assign(w.player, { x: 1.5, y: 1.5, angle: 0, pitch: 0 });
  const r = new Renderer(1);
  r.render(w);
  // The middle row of the view, across the fence: bars, and between them the barrel (in the
  // middle) or the wall behind it, never the black of a hole.
  const y = Math.floor(r.vh / 2) + 2, row = [...r.view.subarray(y * r.vw, (y + 1) * r.vw)].map(dominant);
  const mid = row.slice(r.vw / 2 - 40, r.vw / 2 + 40);
  assert.ok(mid.includes('red'), 'fence bars drawn');
  assert.ok(mid.includes('blue'), 'barrel seen through the gaps');
  assert.ok(!mid.includes('other'), `no holes: ${mid.join(' ')}`);
  assert.ok(row.includes('green'), 'wall behind seen through the gaps');
  // A bar in front of the barrel wins: the barrel never draws over it.
  for (let x = r.vw / 2 - 40; x < r.vw / 2 + 40; x++) {
    if (r.maskN[x] && r.masked(x, y, 5)) assert.equal(row[x], 'red', `column ${x}`);
  }
});
