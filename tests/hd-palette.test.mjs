import test from 'node:test';
import assert from 'node:assert/strict';
import { normalQuantizer } from '../tools/build-hd.mjs';
import { PAL, nearest } from '../tools/hd-lib.mjs';

test('an optional HD neutral ramp prevents khaki colours between grey source tones', () => {
  const grey = PAL[3].map((v, i) => (v + PAL[4][i]) / 2);
  const legacy = normalQuantizer(), neutral = normalQuantizer([0,1,2,3,4,5,6,7]);
  assert.equal(legacy(...grey), nearest(...grey, 'normal'));
  assert.equal(legacy(...grey), 15);
  assert.ok(neutral(...grey) < 8);
  for (let i = 0; i < 8; i++) assert.equal(neutral(...PAL[i]), i);
});

test('an HD normal ramp rejects empty, invalid and emissive entries', () => {
  for (const value of [[], null, [35], [-1], [40], [1.5], ['3']]) assert.throws(() => normalQuantizer(value), /non-emissive palette indices/);
});
