import test from 'node:test';
import assert from 'node:assert/strict';
import { mappedVariant } from '../tools/build-hd.mjs';

function base() {
  return { cw: 2, lo: Uint8Array.from([1, 2, 3, 4]),
    frame: { w: 8, h: 8, idx: Uint8Array.from({ length: 64 }, (_, i) => i % 7) } };
}

test('an explicit HD variant retains every base detail outside the native edit', () => {
  const source = base();
  const target = { cw: 2, lo: Uint8Array.from([1, 0, 3, 4]),
    frame: { w: 8, h: 8, idx: new Uint8Array(64).fill(39) } };
  const result = mappedVariant(source, target);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const expected = x >= 4 && y < 4 ? 0 : source.frame.idx[y * 8 + x];
    assert.equal(result.idx[y * 8 + x], expected);
  }
  assert.equal(result.changed, 1);
});

test('an explicit HD variant rejects incompatible or substantially different artwork', () => {
  const source = base();
  assert.throws(() => mappedVariant(source, { ...base(), cw: 3 }));
  assert.throws(() => mappedVariant(source, { ...base(), lo: Uint8Array.from([0, 0, 3, 4]) }));
});
