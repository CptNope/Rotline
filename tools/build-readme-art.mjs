// Builds the picture sheets the README and docs show: the cast, the bosses, the arsenal,
// the pickups and each zone's walls. Each is the game's own finished art at a whole-number
// scale, nearest-neighbour, labelled in the game's pixel font (ui_font_small). Run again as
// art lands: `npm run build:readme-art`. Missing art is left out, not faked.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { COLORS } from './palette.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs/img');
const manifest = JSON.parse(readFileSync(join(ROOT, 'assets/manifest.json'), 'utf8'));
const present = new Set(JSON.parse(readFileSync(join(ROOT, 'assets/present.json'), 'utf8')));
const byId = new Map(manifest.assets.map((a) => [a.id, a]));
const C = Object.fromEntries(COLORS.map((c) => [c.name, c.rgb]));

// ------------------------------------------------------------------ images

const read = (file) => PNG.sync.read(readFileSync(join(ROOT, file)));

/** The first frame of an asset's first job (its idle, front-facing frame), if it's drawn. */
function firstFrame(id) {
  const a = byId.get(id);
  const file = a?.jobs?.[0]?.files?.[0];
  return file && present.has(file) && existsSync(join(ROOT, file)) ? read(file) : null;
}

/** A canvas filled with one palette colour. */
function canvas(w, h, bg = 'n1') {
  const png = new PNG({ width: w, height: h });
  const [r, g, b] = C[bg];
  for (let i = 0; i < w * h; i++) png.data.set([r, g, b, 255], i * 4);
  return png;
}

/** Draw `src` onto `dst` at x, y, scaled by a whole number; transparent pixels skipped. */
function blit(dst, src, x0, y0, s = 1) {
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = (y * src.width + x) * 4;
      if (src.data[i + 3] < 128) continue;
      for (let dy = 0; dy < s; dy++) {
        for (let dx = 0; dx < s; dx++) {
          const X = x0 + x * s + dx, Y = y0 + y * s + dy;
          if (X < 0 || Y < 0 || X >= dst.width || Y >= dst.height) continue;
          dst.data.set([src.data[i], src.data[i + 1], src.data[i + 2], 255], (Y * dst.width + X) * 4);
        }
      }
    }
  }
}

/** The width and height of the opaque part of an image (its bounding box). */
function bounds(img) {
  let x0 = img.width, y0 = img.height, x1 = -1, y1 = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (img.data[(y * img.width + x) * 4 + 3] < 128) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

/** Crop an image to its bounding box. */
function trim(img) {
  const b = bounds(img);
  if (!b) return img;
  const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) img.data.copy(out.data, y * w * 4, ((b.y0 + y) * img.width + b.x0) * 4, ((b.y0 + y) * img.width + b.x0 + w) * 4);
  return out;
}

// -------------------------------------------------------------------- text

// ui_font_small: 8 × 8 cells, ASCII from the space, 16 to a row; each glyph trimmed to its ink.
const FONT = (() => {
  const file = 'assets/ui/ui_font_small.png';
  if (!present.has(file)) return null;
  const sheet = read(file), glyphs = new Map();
  for (let code = 33; code < 128; code++) {
    const i = code - 32, ox = (i % 16) * 8, oy = Math.floor(i / 16) * 8;
    if (oy + 8 > sheet.height) break;
    let l = 8, r = -1;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (sheet.data[((oy + y) * sheet.width + ox + x) * 4 + 3] >= 128) { l = Math.min(l, x); r = Math.max(r, x); }
    if (r < 0) continue;
    const w = r - l + 1, bits = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < w; x++) bits.push(sheet.data[((oy + y) * sheet.width + ox + l + x) * 4 + 3] >= 128);
    glyphs.set(String.fromCharCode(code), { w, bits });
  }
  return glyphs;
})();

function textWidth(s, scale = 1) {
  if (!FONT) return 0;
  let w = 0;
  for (const ch of s.toUpperCase()) w += (ch === ' ' ? 3 : (FONT.get(ch)?.w ?? 0)) + 1;
  return Math.max(0, w - 1) * scale;
}

/** Write text in the pixel font, centred on cx when `centre`. */
function text(dst, s, x, y, colour = 'n6', scale = 1, centre = false) {
  if (!FONT) return;
  let px = centre ? Math.round(x - textWidth(s, scale) / 2) : x;
  const [r, g, b] = C[colour];
  for (const ch of s.toUpperCase()) {
    if (ch === ' ') { px += 4 * scale; continue; }
    const gl = FONT.get(ch);
    if (!gl) continue;
    for (let gy = 0; gy < 8; gy++) {
      for (let gx = 0; gx < gl.w; gx++) {
        if (!gl.bits[gy * gl.w + gx]) continue;
        for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
          const X = px + gx * scale + dx, Y = y + gy * scale + dy;
          if (X >= 0 && Y >= 0 && X < dst.width && Y < dst.height) dst.data.set([r, g, b, 255], (Y * dst.width + X) * 4);
        }
      }
    }
    px += (gl.w + 1) * scale;
  }
}

// ------------------------------------------------------------------ sheets

/**
 * A row (or rows) of sprites standing on a shared floor line, each labelled underneath.
 * `items`: [{ id, label }]; `scale`: whole number; `perRow`: wrap after this many.
 */
function lineup(items, { scale = 2, perRow = 99, gap = 16, pad = 16, label = 'n6' } = {}) {
  const cells = items.map((it) => ({ ...it, img: firstFrame(it.id) })).filter((it) => it.img).map((it) => ({ ...it, img: trim(it.img) }));
  const rows = [];
  for (let i = 0; i < cells.length; i += perRow) rows.push(cells.slice(i, i + perRow));
  const labelH = FONT ? 8 + 6 : 0;
  const rowH = rows.map((r) => Math.max(...r.map((c) => c.img.height * scale)));
  const cellW = (c) => Math.max(c.img.width * scale, textWidth(c.label) + 4);
  const rowW = rows.map((r) => r.reduce((s, c) => s + cellW(c), 0) + gap * (r.length - 1));
  const W = Math.max(...rowW) + pad * 2;
  const H = rowH.reduce((s, h) => s + h + labelH + gap, 0) - gap + pad * 2;
  const png = canvas(W, H);
  let y = pad;
  rows.forEach((r, ri) => {
    let x = pad + Math.floor((W - pad * 2 - rowW[ri]) / 2);
    for (const c of r) {
      const w = cellW(c);
      blit(png, c.img, x + Math.floor((w - c.img.width * scale) / 2), y + rowH[ri] - c.img.height * scale, scale);
      text(png, c.label, x + w / 2, y + rowH[ri] + 6, label, 1, true);
      x += w + gap;
    }
    y += rowH[ri] + labelH + gap;
  });
  return { png, count: cells.length };
}

/** A grid of square tiles (textures), one row per group, with the group's name on the left. */
function tileRows(groups, { scale = 1, size = 64, gap = 6, pad = 16 } = {}) {
  const labelW = FONT ? Math.max(...groups.map((g) => textWidth(g.label))) + 14 : 0;
  const shown = groups.map((g) => ({ ...g, tiles: g.ids.map(firstFrame).filter(Boolean) })).filter((g) => g.tiles.length);
  const cols = Math.max(...shown.map((g) => g.tiles.length));
  const T = size * scale;
  const W = pad * 2 + labelW + cols * T + (cols - 1) * gap;
  const H = pad * 2 + shown.length * T + (shown.length - 1) * gap;
  const png = canvas(W, H);
  shown.forEach((g, r) => {
    const y = pad + r * (T + gap);
    text(png, g.label, pad, y + Math.floor(T / 2) - 4, 'n6');
    g.tiles.forEach((t, c) => blit(png, t, pad + labelW + c * (T + gap), y, scale));
  });
  return { png, count: shown.reduce((s, g) => s + g.tiles.length, 0) };
}

function save(name, { png, count }) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, name), PNG.sync.write(png));
  console.log(`docs/img/${name}: ${count} pictures, ${png.width} × ${png.height}`);
}

// ------------------------------------------------------------------ the set

save('cast.png', lineup([
  { id: 'enm_shambler', label: 'Shambler' },
  { id: 'enm_shambler_hivis', label: 'Worker' },
  { id: 'enm_shambler_scrubs', label: 'Nurse' },
  { id: 'enm_runner', label: 'Runner' },
  { id: 'enm_crawler', label: 'Crawler' },
  { id: 'enm_spitter', label: 'Spitter' },
  { id: 'enm_screamer', label: 'Screamer' },
  { id: 'enm_hazmat', label: 'Hazmat' },
  { id: 'enm_dog', label: 'Rot Hound' },
  { id: 'enm_bloater', label: 'Bloater' },
  { id: 'enm_brute', label: 'Riot Brute' },
  { id: 'enm_raider_gun', label: 'Raider' },
  { id: 'enm_raider_fire', label: 'Firebug' },
], { scale: 2, perRow: 7 }));

save('bosses.png', lineup([
  { id: 'bos_abomination', label: 'The Abomination' },
  { id: 'bos_warden', label: 'The Warden' },
  { id: 'bos_hiveheart', label: 'The Hive Heart' },
], { scale: 2, gap: 28 }));

save('arsenal.png', lineup([
  { id: 'wpn_axe', label: '1 Fire axe' },
  { id: 'wpn_pistol', label: '2 Pistol' },
  { id: 'wpn_shotgun', label: '3 Shotgun' },
  { id: 'wpn_dbl', label: '4 Double barrel' },
  { id: 'wpn_rifle', label: '5 Assault rifle' },
  { id: 'wpn_nailgun', label: '6 Nail gun' },
  { id: 'wpn_flamer', label: '7 Flamethrower' },
  { id: 'wpn_pipebomb', label: '8 Pipe bombs' },
], { scale: 1, perRow: 4, gap: 24 }));

save('pickups.png', lineup(
  manifest.assets.filter((a) => a.id.startsWith('pkp_')).map((a) => ({ id: a.id, label: '' })),
  { scale: 2, perRow: 12, gap: 12 },
));

// Each zone's walls: the wall textures of each zone kit, in asset-list order.
const ZONES = [['Z0', 'Shared'], ['Z1', 'Main Street'], ['Z2', 'The Overpass'], ['Z3', 'St. Agnes'], ['Z4', 'The Underline'], ['Z5', 'The Foundry'], ['Z6', 'The Wall'], ['Z7', 'The Bloom']];
save('zones.png', tileRows(ZONES.map(([code, label]) => ({
  label,
  ids: manifest.assets.filter((a) => a.id.startsWith(`tex_${code.toLowerCase()}_`) && a.tags?.role === 'wall').slice(0, 7).map((a) => a.id),
})), { scale: 1 }));
