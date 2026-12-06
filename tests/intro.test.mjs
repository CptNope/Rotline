import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ASSETS } from '../tools/asset-source.mjs';
import { SCREEN_H, SCREEN_W } from '../src/config.js';
import { CARD_TIME, CROSSFADE, FADE_IN, INTRO_CARDS, Intro, TYPE_DELAY, drawCard, introState } from '../src/ui/intro.js';
import { TITLE_IDS, TitleScene, beamAngles, drawBeam, drawLayer, findLamps } from '../src/ui/title-scene.js';
import { manifest, placeholderAssets } from './helpers.mjs';

const tex = (w, h, fill) => ({ w, h, data: Uint32Array.from({ length: w * h }, (_, i) => fill(i % w, Math.floor(i / w))) });
const OPAQUE = 0xff000000;

test('every intro card and title layer is in the asset list', () => {
  const ids = new Set(manifest.assets.map((a) => a.id));
  for (const id of [...INTRO_CARDS.map((c) => c.id), ...TITLE_IDS]) assert.ok(ids.has(id), id);
});

test('the game types the captions the art was made for', () => {
  for (const card of INTRO_CARDS) {
    const note = ASSETS.find((a) => a.id === card.id).note;
    assert.ok(note.includes(`"${card.caption}"`), `${card.id}: "${card.caption}" isn't in its asset note`);
  }
});

test('intro timing: fade in, crossfades, a cut at the end', () => {
  const n = INTRO_CARDS.length;
  let s = introState(0, n);
  assert.equal(s.card, 0);
  assert.equal(s.bright, 0);
  assert.equal(s.chars, 0);
  assert.equal(introState(FADE_IN, n).bright, 1);
  assert.equal(introState(TYPE_DELAY + 1, n).chars, 32);
  s = introState(CARD_TIME - CROSSFADE / 2, n);
  assert.equal(s.card, 0);
  assert.ok(Math.abs(s.blend - 0.5) < 1e-9);
  assert.equal(introState(CARD_TIME + 0.1, n).card, 1);
  assert.equal(introState(CARD_TIME * n - 0.1, n).blend, 0, 'the last card cuts, it doesn\'t fade');
  assert.ok(introState(CARD_TIME * n, n).done);
  assert.ok(introState(0, 0).done);
});

test('skipping: a key moves to the next card, the last one ends it, done fires once', () => {
  let done = 0;
  const cards = INTRO_CARDS.slice(0, 3).map((c) => ({ ...c, frame: tex(4, 4, () => OPAQUE) }));
  const intro = new Intro(cards, () => done++);
  intro.next();
  assert.equal(introState(intro.t, 3).card, 1);
  intro.t = CARD_TIME * 2 - CROSSFADE * 0.2; // card 1 mostly faded into card 2
  intro.next();
  assert.equal(done, 1, 'skipping past the last card ends the intro');
  intro.finish();
  intro.update(100);
  assert.equal(done, 1);
});

test('a card at zoom 1 fills the screen pixel for pixel; brightness scales it', () => {
  const card = tex(SCREEN_W, SCREEN_H, (x, y) => (OPAQUE | (y << 8) | (x & 255)) >>> 0);
  const buf = new Uint32Array(SCREEN_W * SCREEN_H);
  drawCard(buf, card, 1);
  assert.deepEqual(buf, card.data);
  drawCard(buf, card, 1, 0);
  assert.ok(buf.every((c) => c === OPAQUE));
});

test('title layers: transparent pixels show through, edges repeat into the drift gap', () => {
  const buf = new Uint32Array(SCREEN_W * SCREEN_H).fill(OPAQUE | 5);
  const layer = tex(SCREEN_W, SCREEN_H, (x, y) => (y < 100 ? 0 : (OPAQUE | (x === 0 ? 9 : 7)) >>> 0));
  drawLayer(buf, layer, 3, false);
  assert.equal(buf[50 * SCREEN_W + 10] & 255, 5, 'keyed-out pixels leave the layer behind');
  for (let x = 0; x <= 3; x++) assert.equal(buf[150 * SCREEN_W + x] & 255, 9, 'the left edge column fills the gap');
  assert.equal(buf[150 * SCREEN_W + 4] & 255, 7);
});

test('the beams come from the highest bright pixel on each side of the wall', () => {
  const wall = tex(SCREEN_W, SCREEN_H, (x, y) => {
    if ((x === 100 && y === 110) || (x === 300 && y === 125)) return (OPAQUE | 0xe0f0ff) >>> 0;
    return y > 140 ? (OPAQUE | 0x303030) >>> 0 : 0;
  });
  assert.deepEqual(findLamps(wall), [{ x: 100, y: 110 }, { x: 300, y: 125 }]);
  const dark = tex(SCREEN_W, SCREEN_H, () => (OPAQUE | 0x202020) >>> 0);
  assert.equal(findLamps(dark).length, 2, 'falls back when nothing glows');
});

test('a beam at angle 0 lights straight up from its lamp, and adds light', () => {
  const buf = new Uint32Array(SCREEN_W * SCREEN_H).fill((OPAQUE | 0x101010) >>> 0);
  const beam = tex(8, 100, () => (OPAQUE | 0x808080) >>> 0);
  drawBeam(buf, beam, 200, 150, 0);
  assert.ok((buf[120 * SCREEN_W + 200] & 255) > 0x10, 'above the lamp is lit');
  assert.equal(buf[170 * SCREEN_W + 200] & 255, 0x10, 'below the lamp is not');
  assert.equal(buf[120 * SCREEN_W + 220] & 255, 0x10, 'beside the beam is not');
  const [a, b] = beamAngles(3);
  assert.ok(Math.abs(a) < 1 && Math.abs(b) < 1);
});

test('the layered title waits for all of its art', () => {
  assert.equal(new TitleScene(placeholderAssets()).ready(), false);
});
