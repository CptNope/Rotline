import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('every generation job points to a declared character reference', () => {
  const manifest = JSON.parse(readFileSync(new URL('../assets/manifest.json', import.meta.url), 'utf8'));
  const ids = new Set(manifest.references.map((r) => r.id));
  for (const asset of manifest.assets) {
    for (const job of asset.jobs) {
      if (job.reference) assert.ok(ids.has(job.reference), `${job.job}: undeclared reference ${job.reference}`);
    }
  }
});
