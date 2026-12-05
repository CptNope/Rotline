import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { MAX_OFFSET, buildFrame, handVariant } from '../tools/build-hd.mjs';
import { DENSITY, HD_DIR, MAP_FILE, PAL, RawImage, encodeIndexedPng, isKey, opaqueBox, readPng } from '../tools/hd-lib.mjs';
import { matchFrame } from '../tools/hd-match.mjs';
import { ROOT, manifest } from './helpers.mjs';

const D = DENSITY;
const tmp = mkdtempSync(join(tmpdir(), 'rotline-hd-'));
test.after(() => rmSync(tmp, { recursive: true, force: true }));

function png(w, h, fill) {
  const p = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = fill(x, y), i = (y * w + x) * 4;
    p.data[i] = c[0]; p.data[i + 1] = c[1]; p.data[i + 2] = c[2]; p.data[i + 3] = c[3] ?? 255;
  }
  return p;
}
const save = (name, p) => { const f = join(tmp, name); writeFileSync(f, PNG.sync.write(p)); return f; };

test('indexed PNGs round-trip with their palette colours and transparency', () => {
  const idx = Uint8Array.from([0, 5, 255, 36, 39, 255]);
  const back = PNG.sync.read(encodeIndexedPng(3, 2, idx));
  for (let i = 0; i < idx.length; i++) {
    const p = back.data.subarray(i * 4, i * 4 + 4);
    if (idx[i] === 255) assert.equal(p[3], 0);
    else assert.deepEqual([...p], [...PAL[idx[i]], 255]);
  }
});

test('the magenta background and its blends are keyed out; palette colours are not', () => {
  assert.ok(isKey(255, 0, 255) && isKey(200, 40, 210));
  for (const [r, g, b] of PAL) assert.ok(!isKey(r, g, b), `${r},${g},${b}`);
});

// A raw: magenta background and two 40 x 80 figures, each 8 bands of 10 px in different
// colours with a dark stripe down x 20-30. The shipped frame is the second figure at 8 x 16.
const BANDS = [23, 10, 30, 4, 14, 36, 19, 8];
const fig = (x, y, x0) => {
  if (x < x0 || x >= x0 + 40 || y < 10 || y >= 90) return [255, 0, 255];
  if (x - x0 >= 20 && x - x0 < 30) return PAL[1];
  return PAL[BANDS[((y - 10) / 10) | 0]];
};
const rawFile = save('raw.png', png(200, 100, (x, y) => (x >= 100 ? fig(x, y, 120) : fig(x, y, 20))));
const shipped = png(16, 24, (x, y) => {
  const fx = x - 3, fy = y - 8;
  if (fx < 0 || fx >= 8 || fy < 0 || fy >= 16) return [0, 0, 0, 0];
  return fx >= 4 && fx < 6 ? PAL[1] : PAL[BANDS[fy >> 1]];
});
const shippedFile = save('shipped_f2.png', shipped); // frame 2 of a 2-frame strip: the second figure

test('the matcher finds the box a frame was cut from', () => {
  const m = matchFrame(shippedFile, [new RawImage(rawFile)], 2, null);
  assert.equal(m.status, 'ok');
  const [x0, y0, x1, y1] = m.box;
  assert.ok(Math.abs(y0 - 10) <= 2 && Math.abs(y1 - 90) <= 2, `y ${y0}-${y1}`);
  assert.ok(Math.abs(x0 - 120) <= 2 && Math.abs(x1 - 160) <= 2, `x ${x0}-${x1}`);
});

test('a high-res frame lines up with its 1× frame, block for block', () => {
  const lo = readPng(shippedFile);
  const hd = buildFrame({ raw: rawFile, box: [120, 10, 160, 90] }, lo);
  assert.equal(hd.w, 16 * D); assert.equal(hd.h, 24 * D);
  // The middle of every 1× pixel's block holds that pixel's colour (the raw is flat bands).
  for (let y = 0; y < lo.h; y++) for (let x = 0; x < lo.w; x++) {
    const a = lo.data[(y * lo.w + x) * 4 + 3];
    const c = hd.idx[(y * D + (D >> 1)) * hd.w + x * D + (D >> 1)];
    if (a < 128) { assert.equal(c, 255, `transparent at ${x},${y}`); continue; }
    assert.deepEqual(PAL[c], [...lo.data.subarray((y * lo.w + x) * 4, (y * lo.w + x) * 4 + 3)], `colour at ${x},${y}`);
  }
});

test('a hand-edited variant takes its source high-res frame with the edited pixels as blocks', () => {
  const cw = 4, srcLo = new Uint8Array(16).fill(3), varLo = srcLo.slice();
  varLo[5] = 7;
  const src = { w: cw * D, h: 4 * D, idx: new Uint8Array(16 * D * D).fill(3) };
  const v = handVariant(src, srcLo, varLo, cw);
  assert.equal(v.changed, 1);
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) assert.equal(v.idx[(1 * D + j) * src.w + 1 * D + i], 7);
  assert.equal(v.idx[0], 3);
  assert.equal(handVariant(src, srcLo, srcLo.map(() => 9), cw), null, 'a completely different frame is not an edit');
});

// ------------------------------------------------------------- the committed set

test('every high-res file is listed, palette-locked and exactly DENSITY times its 1× frame', { skip: !existsSync(join(ROOT, HD_DIR, 'index.json')) }, () => {
  const index = JSON.parse(readFileSync(join(ROOT, HD_DIR, 'index.json'), 'utf8'));
  assert.equal(index.density, D);
  const canvas = new Map();
  for (const a of manifest.assets) for (const j of a.jobs) for (const f of j.files || []) canvas.set(f, a.canvas);
  const pal = new Set(PAL.map((c) => c.join()));
  for (const [file, [w, h]] of Object.entries(index.files)) {
    const [cw, ch] = canvas.get(file) || [];
    assert.ok(cw, `${file} is not a manifest file`);
    assert.deepEqual([w, h], [cw * D, ch * D], file);
    const hd = readPng(join(HD_DIR, file.replace(/^assets\//, '')));
    assert.deepEqual([hd.w, hd.h], [w, h], file);
    for (let i = 0; i < hd.data.length; i += 4) {
      const a = hd.data[i + 3];
      assert.ok(a === 0 || a === 255, `${file}: soft alpha`);
      if (a) assert.ok(pal.has(`${hd.data[i]},${hd.data[i + 1]},${hd.data[i + 2]}`), `${file}: off-palette colour`);
    }
    // Same place on the canvas: the opaque box is DENSITY times the 1× one, give or take MAX_OFFSET 1× pixels.
    const lo = opaqueBox(readPng(file)), hb = opaqueBox(hd);
    if (lo && hb) for (const [a, b] of [[hb.x, lo.x * D], [hb.y, lo.y * D], [hb.x + hb.w, (lo.x + lo.w) * D], [hb.y + hb.h, (lo.y + lo.h) * D]]) {
      assert.ok(Math.abs(a - b) <= MAX_OFFSET * D, `${file}: high-res content is out of place (${a} vs ${b})`);
    }
  }
});

test('the source map only names raws that exist', { skip: !existsSync(join(ROOT, MAP_FILE)) }, () => {
  const map = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));
  for (const [file, e] of Object.entries(map)) {
    assert.ok(existsSync(join(ROOT, file)), `${file} no longer exists`);
    if (e.raw) assert.ok(existsSync(join(ROOT, e.raw)), `${file}: ${e.raw} is missing`);
  }
});
