import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Decals, faceOf, floorUV, POOLS } from '../src/engine/decals.js';
import { Renderer } from '../src/engine/renderer.js';
import { World } from '../src/game/world.js';
import { Enemy } from '../src/game/entities.js';
import { miniLevel, placeholderAssets, seeded } from './helpers.mjs';

// A hall 10 cells long, 3 wide: walls at x = 0 and x = 11, y = 0 and y = 4.
const hall = (things = []) => miniLevel([
  '############',
  '#..........#',
  '#..........#',
  '#..........#',
  '############',
], { things: [{ type: 'ed_player_start', x: 1.5, y: 2.5, angle: 0 }, ...things] });

const world = (things) => new World(placeholderAssets(), hall(things), { god: true, rand: seeded(5) });

test('faceOf names the face a ray hits: west face going east, north face going south', () => {
  assert.equal(faceOf(0, 1, 0), 0);
  assert.equal(faceOf(0, -1, 0), 1);
  assert.equal(faceOf(1, 0, 1), 2);
  assert.equal(faceOf(1, 0, -1), 3);
});

test('a floor decal covers every cell its turned square touches, and maps to 0..1', () => {
  const d = new Decals(world().level);
  const dc = d.addFloor('dcl_scorch', 3, 2, { size: 1, angle: Math.PI / 4 }); // on a cell corner
  const cells = [[2, 1], [3, 1], [2, 2], [3, 2]].map(([x, y]) => y * 12 + x);
  for (const ci of cells) assert.ok(d.floorAt(ci)?.includes(dc), `cell ${ci}`);
  assert.deepEqual(floorUV(dc, 3, 2), [0.5, 0.5]);
  assert.ok(floorUV(dc, 3.65, 2), 'turned 45°, its corner points along x, 0.707 out');
  assert.equal(floorUV(dc, 3.75, 2), null);
  assert.equal(floorUV(dc, 3.4, 2.4), null); // an edge is only 0.5 out, diagonally
});

test('a wall decal sticks to the wall it faces, and not past its reach', () => {
  const w = world();
  // From (9.5, 2.5) facing east, the wall at x = 11 is 1.5 away: its west face.
  const dc = w.decals.onWall('dcl_blood_wall_a', 9.5, 2.5, 0, { reach: 1.6, height: 0.5 });
  assert.ok(dc);
  assert.ok(w.decals.wallAt(2 * 12 + 11, 0).includes(dc));
  assert.ok(Math.abs(dc.u - 0.5) < 1e-6, `u ${dc.u}`);
  assert.equal(dc.v, 0.5);
  assert.equal(w.decals.onWall('dcl_blood_wall_a', 5.5, 2.5, 0, { reach: 1.5 }), null);
});

test('play-made decals are capped per kind, oldest first, and placed ones stay', () => {
  const d = new Decals(world().level);
  const kept = d.addFloor('dcl_puddle', 5, 2, { size: 1 });
  const first = d.addWall('dcl_bullethole', 11, 2, 0, 0.5, 0.5, { size: 0.1, dynamic: 'holes' });
  for (let i = 0; i < POOLS.holes; i++) d.addWall('dcl_bullethole', 11, 2, 0, i / POOLS.holes, 0.5, { size: 0.1, dynamic: 'holes' });
  const blood = d.addFloor('dcl_blood_floor_a', 4, 2, { dynamic: 'blood' });
  assert.equal(d.pools.holes.length, POOLS.holes);
  assert.ok(!d.wallAt(2 * 12 + 11, 0).includes(first), 'the oldest hole went');
  assert.ok(d.floorAt(2 * 12 + 5).includes(kept), 'placed decal stays');
  assert.ok(d.floorAt(2 * 12 + 4).includes(blood), 'holes filling up leave blood alone');
});

test('levels place decals instead of making things of them', () => {
  const w = world([
    { type: 'dcl_blood_floor_a', x: 4.5, y: 2.5, angle: 90 },
    { type: 'dcl_blood_wall_a', x: 10.5, y: 2.5, angle: 0, z: 0.4 },
  ]);
  assert.ok(!w.things.some((t) => t.type?.startsWith('dcl_')));
  assert.equal(w.decals.floorAt(2 * 12 + 4).length, 1);
  assert.equal(w.decals.wallAt(2 * 12 + 11, 0)[0].v, 0.6);
  assert.ok(World.assetIds(hall()).includes('dcl_bullethole'));
});

test('shooting a wall leaves a hole; killing an enemy leaves blood', () => {
  const w = world([{ type: 'enm_shambler', x: 6.5, y: 2.5, angle: 180 }]);
  w.player.angle = Math.PI / 2; // at the south wall, 1.5 away
  w.playerHitscan({ pellets: 3, spread: 0.05, damage: [1, 1] });
  assert.equal(w.decals.pools.holes.length, 3);
  assert.ok(w.decals.wallAt(4 * 12 + 1, 2), 'on the north face of the south wall');
  const z = w.things.find((t) => t instanceof Enemy);
  z.damage(9999, w);
  assert.equal(w.decals.pools.blood.length, 1);
  w.explode(5.5, 2.5, [1, 1], 2);
  assert.equal(w.decals.pools.scorch.length, 1);
});

test('decals draw over the floor and wall, lit like them', () => {
  const w = world([{ type: 'dcl_blood_floor_a', x: 3.5, y: 2.5, size: 1.5 }]);
  const r = new Renderer(1);
  r.render(w);
  const withDecal = r.view.slice();
  const bare = world();
  r.render(bare);
  let diff = 0;
  for (let i = 0; i < withDecal.length; i++) if (withDecal[i] !== r.view[i]) diff++;
  assert.ok(diff > 200, `the decal changed ${diff} pixels`);
});
