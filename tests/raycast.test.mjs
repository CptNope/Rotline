import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Level } from '../src/engine/level.js';
import { castRay, lineOfSight } from '../src/engine/raycast.js';
import { miniLevel } from './helpers.mjs';

const room = new Level(miniLevel([
  '#######',
  '#.....#',
  '#.....#',
  '#.....#',
  '#######',
]));

test('a ray east from the middle of a cell hits the wall at the right distance', () => {
  const hit = castRay(room, 1.5, 2.5, 1, 0);
  assert.equal(hit.cellX, 6);
  assert.equal(hit.side, 0);
  assert.ok(Math.abs(hit.dist - 4.5) < 1e-9);
});

test('a ray north hits a y-facing wall', () => {
  const hit = castRay(room, 3.5, 2.5, 0, -1);
  assert.equal(hit.cellY, 0);
  assert.equal(hit.side, 1);
  assert.ok(Math.abs(hit.dist - 1.5) < 1e-9);
});

test('texture u runs 0..1 across a wall', () => {
  const hit = castRay(room, 1.5, 2.25, 1, 0);
  assert.ok(hit.u >= 0 && hit.u < 1);
});

test('maxDist stops the ray early', () => {
  assert.equal(castRay(room, 1.5, 2.5, 1, 0, 2), null);
});

test('a closed door blocks; an open one lets the ray through to the jamb side wall', () => {
  const json = miniLevel([
    '#######',
    '#..#..#',
    '#.....#',
    '#..#..#',
    '#######',
  ], { things: [{ id: 'd', type: 'int_door_metal', x: 3, y: 2 }] });
  const l = new Level(json);
  const door = l.doorById('d');
  assert.equal(door.orient, 'ns');
  const closed = castRay(l, 1.5, 2.5, 1, 0);
  assert.ok(closed.door);
  assert.ok(Math.abs(closed.dist - 2) < 1e-9);
  assert.equal(lineOfSight(l, 1.5, 2.5, 5.5, 2.5), false);
  door.open = 1;
  const open = castRay(l, 1.5, 2.5, 1, 0);
  assert.equal(open.door, null);
  assert.equal(open.cellX, 6);
  assert.equal(lineOfSight(l, 1.5, 2.5, 5.5, 2.5), true);
});

test('line of sight is blocked by walls', () => {
  const l = new Level(miniLevel([
    '#####',
    '#.#.#',
    '#####',
  ]));
  assert.equal(lineOfSight(l, 1.5, 1.5, 3.5, 1.5), false);
  assert.equal(lineOfSight(l, 1.5, 1.5, 1.6, 1.5), true);
});
