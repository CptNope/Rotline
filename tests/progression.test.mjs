import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TICK } from '../src/config.js';
import { Level } from '../src/engine/level.js';
import { castRay } from '../src/engine/raycast.js';
import { World } from '../src/game/world.js';
import { miniLevel, NO_INPUT, placeholderAssets, readJson, seeded } from './helpers.mjs';

test('a level started directly uses its startKit', () => {
  const w = new World(placeholderAssets(), readJson('levels/z2_overpass.json'));
  const p = w.player;
  assert.ok(p.owned.has('wpn_shotgun'));
  assert.equal(p.weapon, 'wpn_shotgun');
  assert.equal(p.mag.wpn_shotgun, 6, 'magazine loaded from the reserve');
  assert.equal(p.armor, 25);
});

test('gear carries into the next level, keys do not', () => {
  const z1 = new World(placeholderAssets(), readJson('levels/z1_main_street.json'));
  const p1 = z1.player;
  p1.give('wpn_shotgun');
  p1.ammo.shells = 9;
  p1.health = 63;
  p1.keys.add('red');
  const kit = p1.snapshot();
  const z2 = new World(placeholderAssets(), readJson('levels/z2_overpass.json'), { kit });
  const p2 = z2.player;
  assert.equal(p2.health, 63);
  assert.ok(p2.owned.has('wpn_shotgun'));
  assert.equal(p2.ammo.shells, 9, 'carried ammo replaces the startKit');
  assert.equal(p2.keys.size, 0);
});

test('a secret door can wear the wall texture around it', () => {
  const l = new Level(readJson('levels/z2_overpass.json'));
  const d = l.doorById('secret_closet');
  assert.equal(d.secret, true);
  assert.equal(d.tex, 'tex_z2_retaining');
  const hit = castRay(l, 6.5, 12.5, 0, -1);
  assert.equal(hit.door, d);
  assert.equal(hit.id, 'tex_z2_retaining', 'the renderer draws it as the wall');
  assert.ok(l.assetIds().includes('tex_z2_retaining'));
});

test('a door flagged secret counts toward secrets', () => {
  const json = miniLevel([
    '#####',
    '#.#.#',
    '#...#',
    '#####',
  ], { things: [{ id: 's', type: 'int_door_metal', x: 2, y: 2, flags: ['secret'] }] });
  assert.equal(new Level(json).secrets, 1);
});

test('the Overpass runs for ten seconds with everything awake', () => {
  const w = new World(placeholderAssets(), readJson('levels/z2_overpass.json'), { god: true, rand: seeded(4) });
  w.setAlarm(true);
  for (let t = 0; t < 10; t += TICK) w.update(TICK, { ...NO_INPUT, forward: 1, fire: true });
  assert.equal(w.state, 'playing');
});
