import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// The hand-written docs (the generated ones are checked by their builders).
const DOCS = ['README.md', 'ROADMAP.md', 'AGENTS.md', 'CHANGELOG.md',
  ...readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.md') && !['ASSETS.md', 'PROMPTS.md', 'PROMO_PROMPTS.md'].includes(f)).map((f) => `docs/${f}`)];

/** Every relative link and image in a Markdown file: [x](path), ![x](path), src="path", href="path". */
function localLinks(md) {
  const out = [];
  const add = (p) => {
    if (!p || /^(https?:|mailto:|#|data:)/.test(p)) return;
    out.push(decodeURI(p.split('#')[0].split('?')[0]));
  };
  // Skip fenced code, where paths are examples.
  const text = md.replace(/```[\s\S]*?```/g, '');
  for (const m of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) add(m[1]);
  for (const m of text.matchAll(/(?:src|href)="([^"]+)"/g)) add(m[1]);
  return out.filter(Boolean);
}

test('every link and picture in the docs points at a file that exists', () => {
  const missing = [];
  for (const doc of DOCS) {
    const md = readFileSync(join(ROOT, doc), 'utf8');
    for (const p of localLinks(md)) {
      const target = normalize(join(ROOT, dirname(doc), p));
      if (!existsSync(target)) missing.push(`${doc} → ${p}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the README shows the game: logo, screenshots, cast, bosses, arsenal and comic', () => {
  const md = readFileSync(join(ROOT, 'README.md'), 'utf8');
  for (const p of ['promo/out/logo_x4.png', 'docs/img/cast.png', 'docs/img/bosses.png', 'docs/img/arsenal.png', 'docs/img/zones.png', 'docs/img/comic-issue-01.jpg']) {
    assert.ok(md.includes(p), `README shows ${p}`);
  }
  assert.ok((md.match(/promo\/screenshots\/thumbs\//g) || []).length >= 9, 'a screenshot gallery');
});
