import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { COLORS } from '../tools/palette.mjs';
import { AssetStore } from '../src/engine/assets.js';
import { pack } from '../src/engine/color.js';
import { CACHE_BUDGET, DETAIL_BIAS, detailBytes, detailCacheBytes, detailFrame, detailLevels, halve, pickDetail } from '../src/engine/detail.js';
import { Renderer } from '../src/engine/renderer.js';
import { Texture } from '../src/engine/texture.js';
import { World } from '../src/game/world.js';
import { ROOT, manifest, readJson, seeded } from './helpers.mjs';

const C = Object.fromEntries(COLORS.map((c) => [c.name, pack(...c.rgb)]));
const PALETTE = new Set(Object.values(C));

test('halving averages 2 x 2 blocks back onto the palette, keeping glow and see-through by majority', () => {
  const t = new Texture(4, 2);
  // Block 1: four rust pixels. Block 2: three glowing, one dark. Remaining 2 x 2 is split:
  // two see-through, two opaque (half: stays opaque) — tested separately below.
  t.data.set([C.r2, C.r2, C.x3, C.x3, C.r2, C.r2, C.x3, C.n0]);
  t.finalize();
  const h = halve(t);
  assert.deepEqual([h.w, h.h], [2, 1]);
  assert.equal(h.data[0], C.r2);
  assert.equal(h.data[1], C.x3, 'three of four glowing: glows');
  assert.equal(h.bright[1], 1);

  const u = new Texture(2, 2);
  u.data.set([0, 0, 0, C.n3]); // three of four see-through
  assert.equal(halve(u.finalize()).data[0], 0);
  u.data.set([0, 0, C.n3, C.n3]); // half: opaque
  assert.equal(halve(u.finalize()).data[0], C.n3);
});

test('every halved pixel is a palette colour', () => {
  const t = new Texture(16, 16);
  const all = Object.values(C);
  for (let i = 0; i < t.data.length; i++) t.data[i] = all[(i * 7) % all.length];
  for (const { tex } of detailLevels(t.finalize(), 4)) for (const c of tex.data) assert.ok(PALETTE.has(c), c.toString(16));
});

test('palette colours fall in different 15-bit buckets (detail.js looks them up that way)', () => {
  const keys = COLORS.map(({ rgb: [r, g, b] }) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
  assert.equal(new Set(keys).size, COLORS.length);
});

test('expanded 4× and 2× levels stay within the cache budget, and levels drawn this frame are kept', () => {
  const tex = () => { const t = new Texture(64, 64); t.detail = detailLevels(new Texture(1024, 1024).finalize(), 4); return t; };
  const many = Array.from({ length: 24 }, tex); // 24 x 16 MB of 1024 x 1024 at 5 bytes per pixel, expanded
  detailFrame();
  for (const t of many) pickDetail(t, 4);
  assert.ok(detailCacheBytes() >= 24 * 1024 * 1024 * 5, 'all drawn in one frame: all kept');
  detailFrame(); // a frame that draws only the first
  pickDetail(many[0], 4);
  detailFrame(); // trims what that frame didn't draw
  assert.ok(detailCacheBytes() <= CACHE_BUDGET, `next frame: trimmed to the budget (${detailCacheBytes()})`);
  assert.ok(many[0].detail[0].expanded, 'the level drawn this frame survives');
  assert.ok(detailBytes([many[0]]) < 1024 * 1024 * 2 + detailCacheBytes(), 'unexpanded levels cost a byte per pixel');
});

test('detail levels run from the high-res size down to a quarter of 1×', () => {
  const levels = detailLevels(new Texture(256, 256).finalize(), 4);
  assert.deepEqual(levels.map((l) => [l.f, l.tex.w]), [[4, 256], [2, 128], [1, 64], [0.5, 32], [0.25, 16]]);
});

test('the densest level that the screen can show is picked', () => {
  const t = new Texture(64, 64);
  t.detail = detailLevels(new Texture(256, 256).finalize(), 4);
  const f = (px) => pickDetail(t, px).w / 64;
  assert.equal(f(4), 4);
  assert.equal(f(3), 4, `3 px per 1× texel: 4× is within the bias (${DETAIL_BIAS})`);
  assert.equal(f(2), 2);
  assert.equal(f(1), 1);
  assert.equal(f(0.5), 0.5);
  assert.equal(f(0.01), 0.25, 'far away: the smallest level');
  assert.equal(pickDetail(new Texture(8, 8), 4).w, 8, 'no detail levels: the texture itself');
});

// ---------------------------------------------------------------- with the real art

const present = existsSync(join(ROOT, 'assets/present.json')) ? new Set(readJson('assets/present.json')) : new Set();
const hdIndex = existsSync(join(ROOT, 'assets-hd/index.json')) ? readJson('assets-hd/index.json') : null;
function pngTexture(path) {
  const p = PNG.sync.read(readFileSync(join(ROOT, path)));
  return new Texture(p.width, p.height, new Uint32Array(Uint8Array.from(p.data).buffer)).finalize();
}
const realAssets = () => new AssetStore({ manifest, loadImage: async (f) => (present.has(f) ? pngTexture(f) : null) });
const hd = hdIndex && {
  density: hdIndex.density,
  has: (f) => Object.hasOwn(hdIndex.files, f),
  levels: async (f) => detailLevels(pngTexture(f.replace(/^assets\//, 'assets-hd/')), hdIndex.density),
};

function frames(assets, json, scale) {
  const out = [];
  const realRandom = Math.random;
  Math.random = seeded(7);
  try {
    const w = new World(assets, json, { god: true, rand: seeded(1) });
    w.time = 12.34;
    const r = new Renderer(scale);
    const open = [];
    for (let y = 1; y < w.level.h - 1; y++) for (let x = 1; x < w.level.w - 1; x++) if (!w.level.blocks(x, y)) open.push([x + 0.5, y + 0.5]);
    for (let i = 0; i < 6; i++) {
      const [x, y] = open[Math.floor(((i + 0.5) / 6) * open.length)];
      Object.assign(w.player, { x, y, angle: (i * 2.399) % (Math.PI * 2), pitch: 0 });
      r.render(w);
      out.push(createHash('sha1').update(new Uint8Array(r.view.buffer)).digest('hex'));
    }
  } finally {
    Math.random = realRandom;
  }
  return out;
}

test('high-res art attaches to loaded frames, changes the picture, and switching back restores Classic exactly', { skip: !hd || present.size === 0 }, async () => {
  const json = readJson('tests/fixtures/render_level.json');
  const assets = realAssets();
  await assets.load(World.assetIds(json));
  const classic = frames(assets, json, 3);

  await assets.setDetail(hd);
  const withDetail = [...assets.textures.entries()].filter(([, t]) => t.detail);
  assert.ok(withDetail.length > 20, `${withDetail.length} frames got detail levels`);
  for (const [file, t] of withDetail) {
    assert.ok(hd.has(file));
    assert.equal(t.detail[0].tex.w, t.w * hd.density, file);
  }
  const high = frames(assets, json, 3);
  assert.ok(high.every((h, i) => h !== classic[i]), 'every viewpoint looks different with high-res art');

  await assets.setDetail(null);
  assert.ok([...assets.textures.values()].every((t) => !t.detail));
  assert.deepEqual(frames(assets, json, 3), classic, 'Classic again is pixel for pixel the Classic picture');
});

test('frames loaded while high-res is on get their detail levels as they load', { skip: !hd || present.size === 0 }, async () => {
  const assets = new AssetStore({ manifest, loadImage: async (f) => (present.has(f) ? pngTexture(f) : null), detail: hd });
  await assets.load(['enm_shambler']);
  await assets.detailReady();
  const t = assets.frame('enm_shambler', 'walk', 0);
  if (!t.placeholder && hd.has(manifest.assets.find((a) => a.id === 'enm_shambler').jobs.find((j) => j.state === 'walk').files[0])) {
    assert.ok(t.detail, 'shambler walk frame has detail levels');
    assert.equal(t.detail[0].tex.h, t.h * hd.density);
  }
});
