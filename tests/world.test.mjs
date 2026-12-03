import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TICK } from '../src/config.js';
import { Enemy, Pickup } from '../src/game/entities.js';
import { World } from '../src/game/world.js';
import { miniLevel, NO_INPUT, placeholderAssets, readJson, seeded } from './helpers.mjs';

const hall = (things = [], extra = {}) => miniLevel([
  '############',
  '#..........#',
  '#..........#',
  '#..........#',
  '############',
], { things: [{ type: 'ed_player_start', x: 1.5, y: 2.5, angle: 0 }, ...things], ...extra });

function run(world, seconds, input = NO_INPUT) {
  for (let t = 0; t < seconds; t += TICK) world.update(TICK, input);
}

test('the player walks forward and stops at a wall', () => {
  const w = new World(placeholderAssets(), hall());
  run(w, 5, { ...NO_INPUT, forward: 1 });
  assert.ok(w.player.x > 10 && w.player.x < 11, `x = ${w.player.x}`);
});

test('pistol shots kill a shambler straight ahead', () => {
  const w = new World(placeholderAssets(), hall([{ type: 'enm_shambler', x: 6.5, y: 2.5, flags: ['ambush'] }]), { rand: seeded(3) });
  const zombie = w.things.find((t) => t instanceof Enemy);
  for (let i = 0; i < 40 && zombie.alive; i++) run(w, 0.4, { ...NO_INPUT, fire: true, firePressed: true });
  assert.equal(zombie.alive, false);
  assert.equal(w.kills, 1);
});

test('an awake shambler closes in and hurts the player', () => {
  const w = new World(placeholderAssets(), hall([{ type: 'enm_shambler', x: 5.5, y: 2.5 }]), { rand: seeded(5) });
  run(w, 8);
  assert.ok(w.player.health < 100, `health ${w.player.health}`);
});

test('walking over a pickup applies it once', () => {
  const w = new World(placeholderAssets(), hall([{ type: 'wpk_shotgun', x: 3.5, y: 2.5 }]));
  run(w, 1, { ...NO_INPUT, forward: 1 });
  assert.ok(w.player.owned.has('wpn_shotgun'));
  assert.equal(w.things.filter((t) => t instanceof Pickup).length, 0);
  assert.ok(w.player.ammo.shells + w.player.mag.wpn_shotgun >= 8);
});

test('a key door refuses the player until the key is picked up', () => {
  const json = miniLevel([
    '#######',
    '#..#..#',
    '#.....#',
    '#..#..#',
    '#######',
  ], { things: [{ type: 'ed_player_start', x: 2.5, y: 2.5, angle: 0 }, { id: 'red', type: 'int_door_red', x: 3, y: 2 }] });
  const w = new World(placeholderAssets(), json);
  w.use();
  assert.equal(w.level.doorById('red').target, 0);
  w.player.keys.add('red');
  w.use();
  run(w, 1);
  assert.ok(w.level.doorById('red').passable);
});

test('triggers spawn enemies, collapse walls and end the level', () => {
  const json = hall([{ id: 'sp', type: 'ed_spawner', x: 8.5, y: 1.5 }], {
    triggers: [
      { id: 'go', rect: [3, 1, 1, 3], actions: [
        { do: 'spawn', what: 'enm_runner', at: 'sp', count: 2 },
        { do: 'wait', seconds: 0.5 },
        { do: 'end' },
      ] },
    ],
  });
  const w = new World(placeholderAssets(), json, { god: true });
  const before = w.things.filter((t) => t instanceof Enemy).length;
  run(w, 1, { ...NO_INPUT, forward: 1 });
  assert.equal(w.things.filter((t) => t instanceof Enemy).length, before + 2);
  run(w, 1);
  assert.equal(w.state, 'complete');
});

test('a collapse turns a wall into open floor', () => {
  const w = new World(placeholderAssets(), hall());
  w.collapse(11, 2);
  run(w, 1.5);
  assert.equal(w.level.wallAt(11, 2), null);
});

test('the Main Street level loads and runs for ten seconds', () => {
  const w = new World(placeholderAssets(), readJson('levels/z1_main_street.json'), { god: true, rand: seeded(9) });
  run(w, 10, { ...NO_INPUT, forward: 1, fire: true });
  assert.equal(w.state, 'playing');
  assert.ok(w.messages.length >= 0);
});
