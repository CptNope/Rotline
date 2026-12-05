import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from './helpers.mjs';

// The build itself checks the comic's continuity, the formats and that no prompt asks for text,
// and exits non-zero on any problem.
const built = execFileSync(process.execPath, [join(ROOT, 'tools/build-promo.mjs')], { env: { ...process.env, PROMO_CHECK: '1' }, encoding: 'utf8' });
const manifest = JSON.parse(built);

test('promo/manifest.json is up to date with tools/promo-source.mjs (run npm run build:promo)', () => {
  assert.deepEqual(JSON.parse(readFileSync(join(ROOT, 'promo/manifest.json'), 'utf8')), manifest);
});

test('every image job says where its output goes, and every generated one has a prompt and a negative', () => {
  for (const j of manifest.jobs) {
    assert.ok(j.file || j.files?.length, `${j.id} has no output`);
    if (j.kind === 'generate') { assert.ok(j.prompt && j.negative, j.id); assert.match(j.prompt, /no text/, j.id); }
  }
});

test('pixel formats scale by a whole number to exactly their platform size', () => {
  for (const [id, f] of Object.entries(manifest.formats)) {
    if (!f.canvas) continue;
    assert.deepEqual([f.canvas[0] * f.scale, f.canvas[1] * f.scale], f.size, id);
  }
});

test('comic panels carry their characters\' canon word for word, and their reference sheets', () => {
  const panels = manifest.jobs.filter((j) => /^i\d\d_p\d\d_\d$/.test(j.id));
  assert.ok(panels.length >= 25);
  for (const p of panels) for (const ref of p.references.filter((r) => !r.includes('place_'))) {
    const id = ref.split('/').pop().replace('.png', '');
    assert.ok(p.prompt.includes(manifest.cast[id].canon), `${p.id}: ${id}'s canon`);
  }
  // References come before anything that attaches them.
  const order = new Map(manifest.jobs.map((j, i) => [j.file, i]));
  for (const [i, j] of manifest.jobs.entries()) for (const r of j.references || []) if (order.has(r)) assert.ok(order.get(r) < i, `${j.id} attaches ${r} before it's made`);
});
