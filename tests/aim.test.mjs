import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_PITCH, TICK } from '../src/config.js';
import { World } from '../src/game/world.js';
import { miniLevel, NO_INPUT, placeholderAssets } from './helpers.mjs';

const range = (things) => miniLevel([
  '##############',
  '#............#',
  '#............#',
  '#............#',
  '##############',
], { things: [{ type: 'ed_player_start', x: 1.5, y: 2.5, angle: 0 }, ...things] });

test('a shot straight at a zombie hits; one that passes beside it misses', () => {
  const w = new World(placeholderAssets(), range([{ type: 'enm_shambler', x: 6.5, y: 2.5, flags: ['ambush'] }]));
  assert.ok(w.traceShot(1.5, 2.5, 0).thing, 'centre shot should hit');
  assert.equal(w.traceShot(1.5, 2.5, Math.atan2(0.6, 5)).thing, null, 'a shot 0.6 cells to the side should miss');
});

test('shots follow vertical aim: a low crawler needs the player to look down', () => {
  const w = new World(placeholderAssets(), range([{ type: 'enm_crawler', x: 9.5, y: 2.5, flags: ['ambush'] }]));
  const level = w.traceShot(1.5, 2.5, 0, { slope: 0, assist: 0 });
  assert.equal(level.thing, null, 'eye-level shot passes over a crawler');
  const down = w.traceShot(1.5, 2.5, 0, { slope: (0.15 - 0.5) / 8, assist: 0 });
  assert.ok(down.thing, 'aiming down hits it');
  assert.ok(w.traceShot(1.5, 2.5, 0).thing, 'default aim assist still catches it at this range');
});

test('mouse and keys pitch the view, clamped, and Home recentres', () => {
  const w = new World(placeholderAssets(), range([]));
  w.update(TICK, { ...NO_INPUT, mouseY: -1000 });
  assert.equal(w.player.pitch, MAX_PITCH);
  w.update(TICK, { ...NO_INPUT, look: -1 });
  assert.ok(w.player.pitch < MAX_PITCH);
  w.update(TICK, { ...NO_INPUT, lookCenter: true });
  assert.equal(w.player.pitch, 0);
});
