import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { migrateStorage, renamedLevel, LEVEL_RENAMES } from '../src/engine/storage.js';

// A stand-in for localStorage.
function fakeStorage(entries = {}) {
  const m = new Map(Object.entries(entries));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    dump: () => Object.fromEntries(m),
  };
}

test('saves from when the game was Rotline carry over to Wallrot, once', () => {
  const ls = fakeStorage({
    'rotline.settings': '{"music":0.2}',
    'rotline.progress': '{"levelId":"z6_rotline","kit":{"hp":50},"at":1}',
    'rotline.scavenge.best': '1200',
    'wallrot.scavenge.best': '3400', // already saved under the new name: kept
    'something.else': 'x',
  });
  assert.equal(migrateStorage(ls), 2);
  const d = ls.dump();
  assert.equal(d['wallrot.settings'], '{"music":0.2}');
  assert.equal(JSON.parse(d['wallrot.progress']).levelId, 'z6_wall', 'progress points at the renamed level');
  assert.equal(d['wallrot.scavenge.best'], '3400');
  assert.equal(d['rotline.settings'], '{"music":0.2}', 'the old keys stay');
  assert.equal(d['wallrot.something.else'], undefined);
  // A second run changes nothing, even if old keys change afterwards.
  ls.setItem('rotline.settings', '{"music":1}');
  assert.equal(migrateStorage(ls), 0);
  assert.equal(ls.getItem('wallrot.settings'), '{"music":0.2}');
});

test('old level IDs still find their levels', () => {
  const index = JSON.parse(readFileSync(new URL('../levels/index.json', import.meta.url)));
  for (const [from, to] of Object.entries(LEVEL_RENAMES)) {
    assert.equal(renamedLevel(from), to);
    assert.ok(index.some((l) => l.id === to), `${to} is in levels/index.json`);
  }
  assert.equal(renamedLevel('z1_main_street'), 'z1_main_street');
});

test('no player-facing text in the game still says Rotline', () => {
  const files = ['index.html', 'editor/index.html', 'src/ui/menu.js', 'src/ui/intro.js', 'levels/index.json', 'src/procgen/kits.js'];
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /rotline/i, f);
});
