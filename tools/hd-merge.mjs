#!/usr/bin/env node
// Resolves merge conflicts in the high-res art files: npm run merge:hd, during a merge.
//
// art-source/hd-map.json and assets-hd/index.json are generated, and every art batch
// rewrites them, so two branches that both add art always conflict there. This keeps
// every map entry from both sides (when both changed the same entry, the one that's
// locked, or else the better match), then regenerates the set with match:hd and build:hd
// and stages the result. Finish with git commit.

import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAP_FILE, ROOT } from './hd-lib.mjs';

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
const stage = (n) => {
  try { return JSON.parse(git('show', `:${n}:${MAP_FILE}`)); } catch { return null; }
};

const base = stage(1) || {}, ours = stage(2), theirs = stage(3);
if (!ours || !theirs) {
  console.error(`${MAP_FILE} isn't in conflict: run this during a merge (git merge origin/main) that conflicts there.`);
  process.exit(1);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const merged = {};
let fromTheirs = 0, chosen = 0;
for (const file of new Set([...Object.keys(ours), ...Object.keys(theirs)])) {
  const a = ours[file], b = theirs[file];
  if (!b || same(a, b)) merged[file] = a;
  else if (!a) { merged[file] = b; fromTheirs++; }
  else if (same(a, base[file])) { merged[file] = b; fromTheirs++; } // only their side changed it
  else if (same(b, base[file])) merged[file] = a; // only our side changed it
  else { // both changed it: a hand lock wins, then the better match
    chosen++;
    merged[file] = a.locked && !b.locked ? a : b.locked && !a.locked ? b : (a.score ?? 1) <= (b.score ?? 1) ? a : b;
  }
}
const sorted = Object.fromEntries(Object.keys(merged).sort().map((k) => [k, merged[k]]));
writeFileSync(join(ROOT, MAP_FILE), JSON.stringify(sorted, null, 1) + '\n');
console.log(`${MAP_FILE}: ${Object.keys(sorted).length} entries (${fromTheirs} from the other branch${chosen ? `, ${chosen} changed on both sides` : ''})`);

for (const tool of ['tools/hd-match.mjs', 'tools/build-hd.mjs']) {
  const r = spawnSync(process.execPath, [join(ROOT, tool)], { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
git('add', MAP_FILE, 'assets-hd');
console.log('Staged the merged map and the rebuilt assets-hd/. Finish with: git commit');
