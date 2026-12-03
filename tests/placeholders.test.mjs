import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COLORS } from '../tools/palette.mjs';
import { makePlaceholder } from '../src/engine/placeholder.js';
import { manifest } from './helpers.mjs';

const palette = new Set(COLORS.map(({ rgb }) => rgb.join(',')));

test('every frame in the manifest gets a palette-correct placeholder of the right size', () => {
  let count = 0;
  for (const a of manifest.assets) {
    for (const job of a.jobs) {
      job.files.forEach((file, i) => {
        const t = makePlaceholder(a, job.state, i, job.files.length);
        assert.equal(t.w, a.canvas[0], file);
        assert.equal(t.h, a.canvas[1], file);
        for (const c of t.data) {
          const alpha = c >>> 24;
          assert.ok(alpha === 0 || alpha === 255, `${file}: soft alpha`);
          if (alpha) assert.ok(palette.has(`${c & 255},${(c >>> 8) & 255},${(c >>> 16) & 255}`), `${file}: off-palette pixel`);
        }
        count++;
      });
    }
  }
  assert.equal(count, manifest.totals.total);
});

test('wall and floor placeholders are fully opaque', () => {
  for (const a of manifest.assets.filter((x) => /^(tex|flr|cel|sky)_/.test(x.id))) {
    const t = makePlaceholder(a, null, 0, 1);
    assert.equal(t.hasAlpha, false, a.id);
  }
});

test('enemy placeholders leave the background transparent and touch the bottom edge', () => {
  const a = manifest.assets.find((x) => x.id === 'enm_shambler');
  const t = makePlaceholder(a, 'walk', 0, 4);
  assert.equal(t.data[0] >>> 24, 0);
  const bottom = t.data.slice((t.h - 1) * t.w);
  assert.ok(bottom.some((c) => c >>> 24 === 255));
});
