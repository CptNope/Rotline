#!/usr/bin/env node
// Finds, for every shipped frame drawn in the 3D view, the raw AI generation and the
// box in it that the frame was cut from, and writes them to art-source/hd-map.json.
// npm run build:hd then cuts the high-res frames from the same boxes.
//
//   npm run match:hd                 match frames not in the map yet
//   npm run match:hd -- --all        rematch everything except locked entries
//   npm run match:hd -- --only enm_  rematch files whose path contains a string
//
// How it matches: each raw is split into figures along empty (magenta) columns and
// rows. Every figure whose shape fits is averaged down to the frame's size and compared
// with the shipped pixels, then the best box is nudged edge by edge until it fits best.
// Each entry gets a score: the share of the frame's pixels that disagree (lower is
// better). Entries over CHECK_SCORE are marked "check"; look at them on the review page
// (npm start, then /tools/hd-review.html). To fix one by hand, edit its raw and box and
// set "locked": true, or set "hd": false to keep the frame at 1×.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { HD_CATEGORIES, MAP_FILE, ROOT, RawImage, opaqueBox, rawsFor, readPng, seamScore, shippedFiles } from './hd-lib.mjs';

export const CHECK_SCORE = 0.3;
const TILES = new Set(['walls', 'flats']);
const args = process.argv.slice(2);
const ALL = args.includes('--all');
const onlyAt = args.indexOf('--only');
const ONLY = onlyAt > -1 ? args[onlyAt + 1] : null;

/** Runs of occupied cells in counts[], merging gaps shorter than minGap. */
function runs(counts, minCount, minGap) {
  const out = [];
  let start = -1, lastOn = -1;
  for (let i = 0; i <= counts.length; i++) {
    const on = i < counts.length && counts[i] > minCount;
    if (on) {
      if (start < 0) start = i;
      else if (i - lastOn - 1 >= minGap) { out.push([start, lastOn + 1]); start = i; }
      lastOn = i;
    }
  }
  if (start >= 0) out.push([start, lastOn + 1]);
  return out;
}

/** Candidate boxes in a raw: its figures (split along empty columns, then rows), pairs of neighbours, and the whole content. */
function figures(raw, cells) {
  const { w, h } = raw;
  const cols = new Float64Array(w);
  for (let x = 0; x < w; x++) cols[x] = raw.count(x, 0, x + 1, h);
  const total = raw.count(0, 0, w, h);
  if (total === 0) return [];
  const tight = (x0, x1, y0, y1) => {
    let a = x0, b = x1, c = y0, d = y1;
    while (a < b && raw.count(a, c, a + 1, d) <= 1) a++;
    while (b > a && raw.count(b - 1, c, b, d) <= 1) b--;
    while (c < d && raw.count(a, c, b, c + 1) <= 1) c++;
    while (d > c && raw.count(a, d - 1, b, d) <= 1) d--;
    return b - a > 2 && d - c > 2 ? [a, c, b, d] : null;
  };
  const boxes = [];
  const xr = runs(cols, 1, Math.max(3, Math.round(w * 0.004))).filter(([a, b]) => raw.count(a, 0, b, h) > total * 0.004);
  const groups = [...xr.map((r) => [r]), ...xr.slice(1).map((r, i) => [xr[i], r]), xr.length > 2 ? [xr[0], xr[xr.length - 1]] : null].filter(Boolean);
  for (const g of groups) {
    const x0 = g[0][0], x1 = g[g.length - 1][1];
    const rows = new Float64Array(h);
    for (let y = 0; y < h; y++) rows[y] = raw.count(x0, y, x1, y + 1);
    const yr = runs(rows, 1, Math.max(4, Math.round(h * 0.03))).filter(([a, b]) => raw.count(x0, a, x1, b) > total * 0.004);
    for (const [y0, y1] of yr) { const t = tight(x0, x1, y0, y1); if (t) boxes.push(t); }
    const t = tight(x0, x1, 0, h);
    if (t) boxes.push(t);
  }
  // Strips are generated as evenly spaced frames: also cut into n equal cells (and rows of them).
  for (const n of cells) for (const rowsN of [1, 2, 3]) {
    if (n * rowsN > 12) continue;
    const cw = w / n, ch = h / rowsN;
    for (let r = 0; r < rowsN; r++) for (let c = 0; c < n; c++) {
      // Inset a little: sheets drawn as grids have dark borders between cells.
      const ix = Math.max(3, cw * 0.012), iy = Math.max(3, ch * 0.012);
      const t = tight(Math.round(c * cw + ix), Math.round((c + 1) * cw - ix), Math.round(r * ch + iy), Math.round((r + 1) * ch - iy));
      if (t) boxes.push(t);
    }
  }
  const all = tight(0, w, 0, h);
  if (all) boxes.push(all);
  const seen = new Set();
  return boxes.filter((b) => { const k = b.join(); if (seen.has(k)) return false; seen.add(k); return true; });
}

/**
 * Boxes of the frame's shape across an opaque raw (textures, skies): the largest that
 * fits, sliding along the long side, and smaller crops (50-90%) on a grid of positions,
 * because some textures were cut from part of their raw.
 */
function windows(raw, aspect) {
  const out = [];
  const fullW = Math.min(raw.w, raw.h * aspect), fullH = fullW / aspect;
  for (const f of [1, 0.9, 0.8, 0.7, 0.6, 0.5]) {
    const bw = fullW * f, bh = fullH * f, nx = f === 1 ? 16 : 6, ny = f === 1 ? 16 : 6;
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      const x = ((raw.w - bw) * i) / nx, y = ((raw.h - bh) * j) / ny;
      if (f === 1 && i > 0 && j > 0 && raw.w - bw > 1 && raw.h - bh > 1) continue;
      const b = [x, y, x + bw, y + bh];
      b.full = f === 1;
      out.push(b);
    }
  }
  const seen = new Set();
  return out.filter((b) => { const k = b.map((v) => Math.round(v)).join(); if (seen.has(k)) return false; seen.add(k); return true; });
}
/** A partial crop of a texture must beat the full-size one by this much: repeating patterns match loosely at the wrong scale. */
const PARTIAL_MARGIN = 0.02;

/**
 * How badly the raw box, averaged to the frame's size, disagrees with the shipped frame:
 * 0 is a perfect fit. Shipped frames were cut with nearest-neighbour and touched up, so each
 * pixel is compared with the best of its 3 x 3 neighbours in the sample. With reach 0 the
 * comparison is pixel for pixel: stricter, and what refine() uses to place box edges.
 */
function scoreBox(raw, box, frame, fb, reach = 1) {
  const s = raw.sample(box[0], box[1], box[2], box[3], fb.w, fb.h);
  let err = 0, n = 0;
  for (let j = 0; j < fb.h; j++) for (let i = 0; i < fb.w; i++) {
    const p = ((fb.y + j) * frame.w + fb.x + i) * 4;
    const fo = frame.data[p + 3] >= 128, so = s.cov[j * fb.w + i] >= 0.5;
    if (!fo && !so) continue;
    n++;
    let e = 1;
    for (let dj = -reach; dj <= reach && e > 0; dj++) for (let di = -reach; di <= reach; di++) {
      const y = j + dj, x = i + di;
      if (x < 0 || y < 0 || x >= fb.w || y >= fb.h) continue;
      const k = y * fb.w + x;
      if ((s.cov[k] >= 0.5) !== fo) continue;
      if (!fo) { e = 0; break; }
      const dr = s.rgb[k * 3] - frame.data[p], dg = s.rgb[k * 3 + 1] - frame.data[p + 1], db = s.rgb[k * 3 + 2] - frame.data[p + 2];
      e = Math.min(e, Math.sqrt(dr * dr + dg * dg + db * db) / 160);
    }
    err += Math.min(1, e);
  }
  return n ? err / n : 1;
}

/** Nudge each edge of a box while the pixel-for-pixel score improves, in shrinking steps. */
function refine(raw, box, frame, fb) {
  let best = box.slice(), bs = scoreBox(raw, box, frame, fb, 0);
  const unit = Math.max((box[2] - box[0]) / fb.w, (box[3] - box[1]) / fb.h);
  for (const step of [2, 1, 0.5, 0.25].map((s) => s * unit)) {
    for (let pass = 0, moved = true; moved && pass < 12; pass++) {
      moved = false;
      // Single edges, then both edges of an axis together (shift, grow, shrink).
      const moves = [];
      for (let e = 0; e < 4; e++) for (const dir of [-1, 1]) { const m = [0, 0, 0, 0]; m[e] = dir; moves.push(m); }
      for (const [a, c] of [[0, 2], [1, 3]]) for (const [da, dc] of [[1, 1], [-1, -1], [-1, 1], [1, -1]]) { const m = [0, 0, 0, 0]; m[a] = da; m[c] = dc; moves.push(m); }
      for (const m of moves) {
        const b = best.map((v, e) => v + m[e] * step);
        b[0] = Math.max(0, b[0]); b[1] = Math.max(0, b[1]); b[2] = Math.min(raw.w, b[2]); b[3] = Math.min(raw.h, b[3]);
        if (b[2] - b[0] < 2 || b[3] - b[1] < 2) continue;
        const s = scoreBox(raw, b, frame, fb, 0);
        if (s < bs - 1e-6) { bs = s; best = b; moved = true; }
      }
    }
  }
  return [best, bs];
}

/**
 * Raws named after the frame's animation state (walk-raw.png for walk frames) are tried
 * first; the others only if none of those fits.
 */
/**
 * Walls and floors must tile. The raw rarely tiles exactly where the shipped texture was
 * cut (the 1× edges were fixed by hand), so search nearby crops, up to 8% each way, for
 * the one whose wrap-around edges blend in best, one axis at a time.
 */
export function tileBox(raw, box, size = 256) {
  // Neighbour-to-neighbour change inside the texture, measured once.
  const full = raw.sample(box[0], box[1], box[2], box[3], size, size);
  const inner = seamScore(full.rgb, size, size) > 0 ? innerChange(full.rgb, size) : 1;
  const dist = (p, q, n) => {
    let t = 0;
    for (let i = 0; i < n; i++) t += Math.hypot(p[i * 3] - q[i * 3], p[i * 3 + 1] - q[i * 3 + 1], p[i * 3 + 2] - q[i * 3 + 2]);
    return t / n;
  };
  // Only the outermost row and column on each side are needed to judge the wrap.
  const seamOf = (b) => {
    const sx = (b[2] - b[0]) / size, sy = (b[3] - b[1]) / size;
    const l = raw.sample(b[0], b[1], b[0] + sx, b[3], 1, size).rgb, r = raw.sample(b[2] - sx, b[1], b[2], b[3], 1, size).rgb;
    const t = raw.sample(b[0], b[1], b[2], b[1] + sy, size, 1).rgb, d = raw.sample(b[0], b[3] - sy, b[2], b[3], size, 1).rgb;
    return (dist(l, r, size) + dist(t, d, size)) / 2 / inner;
  };
  let best = box.slice(), bs = seamOf(best);
  const before = bs;
  for (let round = 0; round < 2; round++) for (const [a, c, lim] of [[0, 2, raw.w], [1, 3, raw.h]]) {
    const span = best[c] - best[a], step = span * 0.004;
    let bb = best;
    for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
      const b = best.slice();
      b[a] += i * step; b[c] += j * step;
      if (b[a] < 0 || b[c] > lim || b[c] - b[a] < span * 0.85) continue;
      const sc = seamOf(b);
      if (sc < bs - 1e-3) { bs = sc; bb = b; }
    }
    best = bb;
  }
  return { box: best, seam: bs, seamBefore: before };
}

/** Average colour change between neighbouring pixels of a size x size RGB image. */
function innerChange(rgb, size) {
  let t = 0, n = 0;
  for (let y = 0; y < size; y++) for (let x = 1; x < size; x++) {
    const a = (y * size + x) * 3, b = a - 3, c = x < size && y > 0 ? a - size * 3 : -1;
    t += Math.hypot(rgb[a] - rgb[b], rgb[a + 1] - rgb[b + 1], rgb[a + 2] - rgb[b + 2]); n++;
    if (c >= 0) { t += Math.hypot(rgb[a] - rgb[c], rgb[a + 1] - rgb[c + 1], rgb[a + 2] - rgb[c + 2]); n++; }
  }
  return t / n || 1;
}

export function matchFrame(file, raws, frames = 1, state = null, previous = null) {
  const m = matchFrameFresh(file, raws, frames, state);
  // A rematch never makes a frame worse: the previous box competes too.
  const raw = previous?.box && raws.find((r) => r.path === previous.raw);
  if (raw && m.score !== undefined) {
    const frame = readPng(file), fb = opaqueBox(frame);
    const s = scoreBox(raw, previous.box, frame, fb);
    if (s < m.score - 1e-6) return { ...m, raw: raw.path, box: previous.box, score: Math.round(s * 1000) / 1000, status: s > CHECK_SCORE ? 'check' : 'ok' };
  }
  return m;
}

function matchFrameFresh(file, raws, frames, state) {
  const own = state ? raws.filter((r) => r.path.split('/').pop().startsWith(state + '-')) : [];
  if (own.length && own.length < raws.length) {
    const m = matchIn(file, own, frames);
    if (m.status === 'ok') return m;
    const any = matchIn(file, raws, frames);
    return any.score < (m.score ?? 1) - 0.03 ? any : m;
  }
  return matchIn(file, raws, frames);
}

function matchIn(file, raws, frames) {
  const frame = readPng(file), fb = opaqueBox(frame);
  // Frame k of an n-frame strip usually sits in the k-th cell: a small bonus for that, so
  // repeated poses (attack frames 1 and 3) keep their order.
  const k = Number((/_f(\d+)\.png$/.exec(file) || [])[1] || 1) - 1;
  const inCell = (raw, b) => frames > 1 && Math.floor(((b[0] + b[2]) / 2 / raw.w) * frames) === k;
  const prior = (raw, b, score) => (inCell(raw, b) ? score * 0.92 - 0.002 : score);
  if (!fb) return { status: 'none', reason: 'empty frame' };
  const aspect = fb.w / fb.h;
  const cands = [];
  for (const raw of raws) {
    const boxes = raw.keyed > 0.02 ? figures(raw, [...new Set([frames, 1, 2, 3, 4, 5, 6])]) : [[0, 0, raw.w, raw.h], ...windows(raw, aspect)];
    for (const b of boxes) {
      const a = (b[2] - b[0]) / (b[3] - b[1]);
      if (Math.abs(Math.log(a / aspect)) > 0.4) continue;
      cands.push({ raw, box: b, partial: b.full === false, score: prior(raw, b, scoreBox(raw, b, frame, fb)) });
    }
  }
  if (!cands.length) return { status: 'none', reason: 'no figure in the raws has the frame’s shape' };
  cands.sort((p, q) => p.score - q.score);
  let best = null;
  const tryList = cands.slice(0, 6);
  const bestWhole = cands.find((c) => !c.partial);
  if (bestWhole && !tryList.includes(bestWhole)) tryList.push(bestWhole);
  for (const c of tryList) {
    const [box] = refine(c.raw, c.box, frame, fb);
    const score = scoreBox(c.raw, box, frame, fb);
    const ranked = prior(c.raw, box, score) + (c.partial ? PARTIAL_MARGIN : 0);
    if (!best || ranked < best.ranked) best = { raw: c.raw, box, score, ranked };
  }
  const r1 = (v) => Math.round(v * 10) / 10;
  return {
    raw: best.raw.path,
    box: best.box.map(r1),
    at: [fb.x, fb.y, fb.w, fb.h],
    score: Math.round(best.score * 1000) / 1000,
    status: best.score > CHECK_SCORE ? 'check' : 'ok',
  };
}

function main() {
  const map = existsSync(join(ROOT, MAP_FILE)) ? JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8')) : {};
  const files = shippedFiles().filter((f) => HD_CATEGORIES.has(f.asset.category) && f.job.type === 'generate');
  const byAsset = new Map();
  for (const f of files) {
    const old = map[f.file];
    if (old?.locked) continue;
    if (ONLY ? !f.file.includes(ONLY) : old && !ALL) continue;
    if (!byAsset.has(f.asset.id)) byAsset.set(f.asset.id, []);
    byAsset.get(f.asset.id).push(f);
  }
  let done = 0;
  const t0 = Date.now();
  for (const [id, list] of byAsset) {
    const paths = rawsFor(id);
    const raws = paths.map((p) => new RawImage(p));
    for (const f of list) {
      const old = map[f.file] || {};
      let m = raws.length ? matchFrame(f.file, raws, f.job.frames || 1, f.job.state, old.raw ? old : null) : { status: 'none', reason: 'no raw in art-source/' + id };
      if (m.box && TILES.has(f.asset.category) && !id.startsWith('sky')) {
        const t = tileBox(raws.find((r) => r.path === m.raw), m.box);
        m = { ...m, box: t.box.map((v) => Math.round(v * 10) / 10), seam: Math.round(t.seam * 100) / 100 };
      }
      map[f.file] = { ...m, ...(old.hd === false ? { hd: false } : {}) };
      done++;
    }
    process.stdout.write(`\r${done} frames matched (${((Date.now() - t0) / 1000).toFixed(0)} s)   `);
  }
  const sorted = Object.fromEntries(Object.keys(map).sort().map((k) => [k, map[k]]));
  writeFileSync(join(ROOT, MAP_FILE), JSON.stringify(sorted, null, 1) + '\n');
  const all = Object.values(sorted), count = (s) => all.filter((e) => e.status === s).length;
  console.log(`\n${all.length} frames in ${MAP_FILE}: ${count('ok')} ok, ${count('check')} to check, ${count('none')} without a source`);
}

if (process.argv[1] && process.argv[1].endsWith('hd-match.mjs')) main();
