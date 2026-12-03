import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Level, MARKERS } from '../src/engine/level.js';
import { ACTIONS } from '../src/game/triggers.js';
import { manifest, readJson } from './helpers.mjs';

const ids = new Set(manifest.assets.map((a) => a.id));
const levels = readJson('levels/index.json');

for (const entry of levels) {
  const json = readJson(entry.file);

  test(`${entry.id}: grids decode at the declared size`, () => {
    const level = new Level(json);
    assert.equal(level.walls.length, level.w * level.h);
    assert.equal(json.id, entry.id);
  });

  test(`${entry.id}: every asset ID exists in the manifest`, () => {
    const level = new Level(json);
    const missing = level.assetIds().filter((id) => !ids.has(id));
    assert.deepEqual(missing, []);
    const badMarkers = level.things.filter((t) => t.type.startsWith('ed_') && !MARKERS.includes(t.type)).map((t) => t.type);
    assert.deepEqual(badMarkers, []);
  });

  test(`${entry.id}: every open cell has a floor, and the edge is sealed`, () => {
    const l = new Level(json);
    for (let y = 0; y < l.h; y++) {
      for (let x = 0; x < l.w; x++) {
        const open = l.walls[y * l.w + x] === null;
        if (open) assert.ok(l.floors[y * l.w + x], `no floor at ${x},${y}`);
        if (x === 0 || y === 0 || x === l.w - 1 || y === l.h - 1) assert.ok(!open || l.doorAt(x, y), `open edge cell at ${x},${y}`);
      }
    }
  });

  test(`${entry.id}: doors sit between two walls`, () => {
    const l = new Level(json);
    for (const d of l.doors.values()) {
      const ew = l.isWall(d.x - 1, d.y) && l.isWall(d.x + 1, d.y);
      const ns = l.isWall(d.x, d.y - 1) && l.isWall(d.x, d.y + 1);
      assert.ok(ew || ns, `door ${d.id} at ${d.x},${d.y} has no frame`);
      assert.equal(l.walls[d.y * l.w + d.x], null, `door ${d.id} sits on a wall cell`);
    }
  });

  test(`${entry.id}: triggers use known actions and point at things that exist`, () => {
    const l = new Level(json);
    const thingIds = new Set(l.things.map((t) => t.id).filter(Boolean));
    for (const t of l.triggers) {
      for (const a of t.actions) {
        assert.ok(ACTIONS.includes(a.do), `${t.id}: unknown action ${a.do}`);
        if (['open', 'close', 'lock', 'unlock'].includes(a.do)) assert.ok(l.doorById(a.target), `${t.id}: no door ${a.target}`);
        if (a.do === 'spawn' && typeof a.at === 'string') assert.ok(thingIds.has(a.at), `${t.id}: no marker ${a.at}`);
        if (a.do === 'collapse') assert.ok(l.isWall(...a.target), `${t.id}: nothing to collapse at ${a.target}`);
      }
      if (t.use) assert.ok(l.isWall(...t.use), `${t.id}: use cell ${t.use} is not a wall`);
    }
  });

  test(`${entry.id}: the player starts in open space and can reach every pickup`, () => {
    const l = new Level(json);
    const sx = Math.floor(l.start.x), sy = Math.floor(l.start.y);
    assert.equal(l.walls[sy * l.w + sx], null);
    // Flood fill through every door (keys and switches are found on the way).
    const seen = new Set([sy * l.w + sx]);
    const queue = [[sx, sy]];
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const i = ny * l.w + nx;
        if (!l.inside(nx, ny) || seen.has(i) || l.walls[i] !== null) continue;
        seen.add(i);
        queue.push([nx, ny]);
      }
    }
    // Cells behind collapsible walls count as reachable.
    const collapses = l.triggers.flatMap((t) => t.actions.filter((a) => a.do === 'collapse').map((a) => a.target));
    const reachable = (x, y) => seen.has(Math.floor(y) * l.w + Math.floor(x));
    for (const t of l.things.filter((t) => t.type.startsWith('pkp_') || t.type.startsWith('wpk_'))) {
      assert.ok(reachable(t.x, t.y) || collapses.length, `${t.type} at ${t.x},${t.y} is unreachable`);
    }
    for (const t of l.triggers.filter((t) => t.use)) {
      const [ux, uy] = t.use;
      const touch = [[ux + 1, uy], [ux - 1, uy], [ux, uy + 1], [ux, uy - 1]].some(([x, y]) => reachable(x, y));
      assert.ok(touch, `switch ${t.id} at ${t.use} can't be reached`);
    }
  });
}
