// High-res art (Settings → Art detail). A Texture always holds its shipped 1× pixels, which
// gameplay uses (hit tests, sizes). In High mode it also carries `detail`: the same frame
// at several pixel densities, built from assets-hd/ (ADR 0017) by halving:
//
//   [{ f: 4, tex }, { f: 2, tex }, { f: 1, tex }, { f: 0.5, tex }, { f: 0.25, tex }]
//
// The renderer asks for the densest level that isn't finer than the screen can show
// (pickDetail), so close art gets every pixel and distant art is averaged instead of
// skipping pixels, which is what makes it shimmer. Every level stays palette-locked, and a
// pixel glows only where most of the pixels it was averaged from glow.
//
// Memory: the art is palette-locked, so levels are kept as one byte per pixel (a palette
// index) instead of five (colour + glow flag). The 4× and 2× levels are expanded into
// drawable Textures only when drawn, and the expanded ones live in a cache of at most
// CACHE_BUDGET bytes, least recently drawn dropped first. The smaller levels are always
// expanded; they're small.

import { COLORS } from '../../tools/palette.mjs';
import { pack } from './color.js';
import { Texture } from './texture.js';

/** A level is used while each of its texels covers at least 1 / DETAIL_BIAS screen pixels. */
export const DETAIL_BIAS = 1.35;
export const CACHE_BUDGET = 64 * 1048576;
const MIN_F = 0.25;
const CLEAR = 255; // palette index for "transparent"

// ---------------------------------------------------------------- palette tables
const PAL32 = new Uint32Array(256); // index -> packed colour (CLEAR -> 0, transparent)
const PAL_BRIGHT = new Uint8Array(256); // index -> 1 if it glows
const RGB = COLORS.map((c) => c.rgb);
COLORS.forEach(({ rgb, fullbright }, i) => { PAL32[i] = pack(rgb[0], rgb[1], rgb[2]); PAL_BRIGHT[i] = fullbright ? 1 : 0; });
const key15 = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
// Exact palette colours by 15-bit key (they're all in different buckets; tests/detail.test.mjs checks).
const EXACT = new Uint8Array(32768).fill(CLEAR);
COLORS.forEach(({ rgb }, i) => { EXACT[key15(...rgb)] = i; });
const NORMAL = COLORS.map((c, i) => i).filter((i) => !COLORS[i].fullbright);
const GLOW = COLORS.map((c, i) => i).filter((i) => COLORS[i].fullbright);
const luts = { normal: new Uint8Array(32768).fill(CLEAR), glow: new Uint8Array(32768).fill(CLEAR), any: new Uint8Array(32768).fill(CLEAR) };

/** Palette index of the nearest colour among the glowing, non-glowing or all ones; cached per 15-bit colour. */
function nearest(r, g, b, set) {
  const lut = luts[set], k = key15(r, g, b);
  let c = lut[k];
  if (c !== CLEAR) return c;
  let best = Infinity;
  for (const i of set === 'glow' ? GLOW : set === 'normal' ? NORMAL : RGB.keys()) {
    const p = RGB[i], d = (r - p[0]) ** 2 + (g - p[1]) ** 2 + (b - p[2]) ** 2;
    if (d < best) { best = d; c = i; }
  }
  lut[k] = c;
  return c;
}

/** Palette indices of a texture's pixels (CLEAR where see-through). */
export function toIndices(t) {
  return indicesOf(t.data);
}

/** Palette indices of packed pixels (Uint32, 0xAABBGGRR as in ImageData on little-endian machines). */
export function indicesOf(data) {
  const out = new Uint8Array(data.length);
  for (let i = 0; i < out.length; i++) {
    const c = data[i];
    if ((c >>> 24) < 128) { out[i] = CLEAR; continue; }
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    const e = EXACT[key15(r, g, b)];
    out[i] = e !== CLEAR && PAL32[e] === ((c | 0xff000000) >>> 0) ? e : nearest(r, g, b, 'any');
  }
  return out;
}

/** A drawable Texture from palette indices. */
export function expand(w, h, idx) {
  const t = new Texture(w, h);
  const data = t.data, bright = (t.bright = new Uint8Array(idx.length));
  for (let i = 0; i < idx.length; i++) {
    const v = idx[i];
    data[i] = PAL32[v];
    bright[i] = PAL_BRIGHT[v];
    if (v === CLEAR) t.hasAlpha = true;
  }
  return t;
}

/** Half the size (rounded up): each pixel from up to 2 x 2, averaged, back on the palette. */
export function halveIndices(w, h, src) {
  const W = Math.max(1, Math.ceil(w / 2)), H = Math.max(1, Math.ceil(h / 2));
  const dst = new Uint8Array(W * H).fill(CLEAR);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let n = 0, op = 0, ng = 0, r = 0, g = 0, b = 0, gr = 0, gg = 0, gb = 0;
      for (let dy = 0; dy < 2; dy++) {
        const sy = 2 * y + dy;
        if (sy >= h) continue;
        for (let dx = 0; dx < 2; dx++) {
          const sx = 2 * x + dx;
          if (sx >= w) continue;
          n++;
          const v = src[sy * w + sx];
          if (v === CLEAR) continue;
          op++;
          const p = RGB[v];
          if (PAL_BRIGHT[v]) { ng++; gr += p[0]; gg += p[1]; gb += p[2]; }
          else { r += p[0]; g += p[1]; b += p[2]; }
        }
      }
      if (op * 2 < n) continue; // mostly see-through: stays transparent
      const m = op - ng;
      dst[y * W + x] = ng * 2 >= op ? nearest(gr / ng, gg / ng, gb / ng, 'glow') : nearest(r / m, g / m, b / m, 'normal');
    }
  }
  return { w: W, h: H, idx: dst };
}

/** halveIndices for a Texture, returning a Texture (for tests and tools). */
export function halve(t) {
  const h = halveIndices(t.w, t.h, toIndices(t));
  return expand(h.w, h.h, h.idx);
}

// ---------------------------------------------------------------- expansion cache
let clock = 0;
const cache = new Map(); // Level -> bytes, oldest drawn first
let cacheBytes = 0;

/**
 * The renderer calls this at the start of each frame. Trims the cache to its budget,
 * least recently drawn first, but keeps everything the last frame drew (so a frame that
 * needs more than the budget can still be drawn every frame without re-expanding).
 */
export function detailFrame() {
  trim();
  clock++;
}

function trim() {
  for (const [l, b] of cache) {
    if (cacheBytes <= CACHE_BUDGET) break;
    if (l.used === clock) continue;
    l.expanded = null; cache.delete(l); cacheBytes -= b;
  }
}

/** Drop every expanded level (switching art detail off). */
export function clearDetailCache() {
  for (const l of cache.keys()) l.expanded = null;
  cache.clear();
  cacheBytes = 0;
}

/** Bytes held by expanded detail levels in the cache. */
export function detailCacheBytes() { return cacheBytes; }

class Level {
  constructor(f, w, h, idx, pinned) {
    this.f = f; this.w = w; this.h = h; this.idx = idx;
    this.pinned = pinned;
    this.expanded = pinned ? expand(w, h, idx) : null;
    this.used = 0;
  }

  /** The drawable texture, expanded on first use and kept while there's room. */
  get tex() {
    if (this.pinned) return this.expanded;
    if (this.used !== clock) {
      this.used = clock;
      if (this.expanded) { cache.delete(this); cache.set(this, this.idx.length * 5); }
    }
    if (!this.expanded) {
      this.expanded = expand(this.w, this.h, this.idx);
      const bytes = this.idx.length * 5;
      cache.set(this, bytes);
      cacheBytes += bytes;
      trim();
    }
    return this.expanded;
  }

  get bytes() { return this.idx.length + (this.pinned ? this.idx.length * 5 : 0); }
}

/**
 * The halvings of palette indices `density` times the 1× size, down to MIN_F: plain data
 * ({ f, w, h, idx }), so a worker can build them (src/engine/detail-worker.js).
 */
export function indexLevels(w, h, idx, density) {
  let f = density;
  const out = [{ f, w, h, idx }];
  while (f > MIN_F && w > 1 && h > 1) {
    ({ w, h, idx } = halveIndices(w, h, idx));
    f /= 2;
    out.push({ f, w, h, idx });
  }
  return out;
}

/** Drawable detail levels from indexLevels() data. */
export function levelsFrom(data) {
  return data.map(({ f, w, h, idx }) => new Level(f, w, h, idx, f <= 1));
}

/** Detail levels from a high-res texture `density` times the size of the shipped one. */
export function detailLevels(hd, density) {
  return levelsFrom(indexLevels(hd.w, hd.h, toIndices(hd), density));
}

/**
 * The texture to draw `t` with when each of its 1× texels covers `pxPerTexel` screen pixels:
 * the densest level whose texels are still at least 1 / DETAIL_BIAS pixels. Without
 * detail levels (Classic mode, missing high-res art), `t` itself.
 */
export function pickDetail(t, pxPerTexel) {
  const L = t.detail;
  if (!L) return t;
  const fmax = pxPerTexel * DETAIL_BIAS;
  for (let i = 0; i < L.length; i++) if (L[i].f <= fmax) return L[i].tex;
  return L[L.length - 1].tex;
}

/** Bytes the detail levels of these textures hold, plus the expansion cache. */
export function detailBytes(textures) {
  let n = cacheBytes;
  for (const t of textures) if (t.detail) for (const l of t.detail) n += l.bytes;
  return n;
}
