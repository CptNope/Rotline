import test from 'node:test';
import assert from 'node:assert/strict';
import { normalQuantizer, glowQuantizer, buildFrame } from '../tools/build-hd.mjs';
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

test('an optional green HD glow ramp excludes warm emissive colours', () => {
  const legacy = glowQuantizer(), green = glowQuantizer([38,39]);
  for (const sample of [[255,210,90], [235,230,160], [240,150,60]]) {
    assert.equal(legacy(...sample), nearest(...sample, 'glow'));
    assert.ok(legacy(...sample) < 38);
    assert.ok([38,39].includes(green(...sample)));
  }
  assert.equal(green(...PAL[38]), 38);
  assert.equal(green(...PAL[39]), 39);
});

test('an HD glow ramp rejects invalid entries and conflicting native emission', () => {
  for (const value of [[], null, [19], [-1], [40], [38.5], ['38']]) assert.throws(() => glowQuantizer(value), /emissive palette indices/);
  assert.throws(() => buildFrame({glowPalette:[38,39]}, {w:1,h:1,data:Uint8Array.from([...PAL[35],255])}), /omits a native emissive colour/);
});
