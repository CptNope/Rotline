import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Level } from '../src/engine/level.js';
import { validateLevel } from '../src/engine/validate.js';
import { manifest, miniLevel, readJson } from './helpers.mjs';

const ids = new Set(manifest.assets.map((a) => a.id));
const levels = readJson('levels/index.json');

for (const entry of levels) {
  const json = readJson(entry.file);

  test(`${entry.id}: id and size match the index`, () => {
    const level = new Level(json);
    assert.equal(level.walls.length, level.w * level.h);
    assert.equal(json.id, entry.id);
  });

  test(`${entry.id}: passes every level check with no errors`, () => {
    const errors = validateLevel(json, ids).filter((p) => p.severity === 'error');
    assert.deepEqual(errors, []);
  });
}

test('the validator catches the mistakes that break levels', () => {
  const broken = miniLevel([
    '#####',
    '#...#',
    '#.#.#',
    '#....',
    '#####',
  ], {
    things: [
      { type: 'enm_shambler', x: 2.5, y: 2.5 },
      { id: 'd', type: 'int_door_metal', x: 1, y: 1 },
      { type: 'pkp_nonsense', x: 1.5, y: 3.5 },
    ],
    triggers: [{ id: 't', use: [1, 1], actions: [{ do: 'open', target: 'nope' }, { do: 'explode' }, { do: 'sound', id: 'kazoo', at: 'nowhere' }] }],
  });
  const messages = validateLevel(broken, ids).map((p) => p.message).join('\n');
  for (const expect of ['No player start', 'inside a wall', 'Door d needs walls', 'Unknown asset ID "pkp_nonsense"',
    'map edge', 'use cell is not a wall', 'no door with id "nope"', 'unknown action "explode"', 'no built-in sound "kazoo"', 'no marker with id "nowhere"']) {
    assert.ok(messages.includes(expect), `expected "${expect}" in:\n${messages}`);
  }
});
