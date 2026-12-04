// Software renderer. Two layers:
//   - `view`: the 3D view at 384 x 184 times `scale` (Settings → Render resolution).
//     Walls by DDA ray casting, floors and ceilings by row casting, a wrapping sky
//     panorama where the ceiling is open, billboard sprites clipped against a
//     per-column depth buffer, then the first-person weapon (kept at its pixel size).
//   - `buf`: a 384 x 216 layer for the status bar, text, crosshair and screens,
//     transparent over the view. The presenter puts `buf` on top of `view`.
// Higher scales give walls, floors and sprites more screen pixels, so distant
// art keeps its detail instead of dropping texels; the HUD stays pixel art.

import { EYE, MAX_DIST, MIN_SHADE, PLANE, PROJ, SCREEN_H, SCREEN_W, SIDE_SHADE, SKY_H, SKY_W, VIEW_H, VIEW_W } from '../config.js';
import { shade } from './color.js';
import { flickerFrame } from './assets.js';
import { castRay } from './raycast.js';

const TAU = Math.PI * 2;

export class Renderer {
  constructor(scale = 1) {
    this.buf = new Uint32Array(SCREEN_W * SCREEN_H);
    this.level = null;
    this.minShade = MIN_SHADE;
    this.setScale(scale);
  }

  /** Render the 3D view at `s` times 384 x 184 (1 to 4). */
  setScale(s) {
    s = Math.max(1, Math.min(4, Math.round(s) || 1));
    if (s === this.scale) return;
    this.scale = s;
    this.vw = VIEW_W * s;
    this.vh = VIEW_H * s;
    this.proj = PROJ * s;
    this.view = new Uint32Array(this.vw * this.vh);
    // Emissive layer: the colour of every fullbright pixel in the 3D view, black elsewhere.
    // The presenter blurs it into bloom, so only things that give off light glow.
    this.glow = new Uint32Array(this.vw * this.vh);
    this.zbuf = new Float32Array(this.vw);
  }

  /** Index the level's flats once, so the per-pixel loop works on small integers. */
  prepare(level) {
    this.level = level;
    this.levelVersion = level.version || 0;
    const ids = [...new Set([...level.floors, ...level.ceilings].filter(Boolean))];
    this.flatIds = ids;
    const index = new Map(ids.map((id, i) => [id, i]));
    this.floorIdx = Int16Array.from(level.floors, (v) => (v ? index.get(v) : -1));
    this.ceilIdx = Int16Array.from(level.ceilings, (v) => (v ? index.get(v) : -1));
    this.cellFrame = new Int8Array(level.w * level.h); // per-cell frame of flickering flats
    this.flickerCells = null;
  }

  /** 0..256 brightness for a surface at distance d in a cell with light level L (0..255). */
  light(d, L) {
    const fall = Math.max(this.minShade, 1 - d / MAX_DIST);
    return Math.max(0, Math.min(256, Math.round(fall * L)));
  }

  render(world) {
    const { level, assets, player, time } = world;
    if (level !== this.level || (level.version || 0) !== this.levelVersion) this.prepare(level);
    this.buf.fill(0); // the HUD layer starts transparent
    const buf = this.view;
    const glow = this.glow;
    glow.fill(0);
    const S = this.scale, VW = this.vw, VH = this.vh, PJ = this.proj;
    this.minShade = player.nightVision > 0 ? 0.75 : MIN_SHADE;

    const dirX = Math.cos(player.angle), dirY = Math.sin(player.angle);
    const planeX = -dirY * PLANE, planeY = dirX * PLANE;
    const px = player.x, py = player.y;
    const horizon = Math.floor(VH / 2 + (player.pitch + player.viewBob) * S);

    // ---------------------------------------------------------------- sky + flats
    const flatTex = this.flatIds.map((id) => assets.animated(id, time, 4));
    // Flickering flats (fluorescent panels) pick a frame per cell, so lights blink independently.
    const flick = this.flatIds.map((id) => (assets.anim(id) === 'flicker' ? Array.from({ length: assets.frameCount(id) }, (_, f) => assets.frame(id, null, f)) : null));
    if (!this.flickerCells) {
      this.flickerCells = [];
      level.floors.forEach((_, i) => { const a = this.floorIdx[i], b = this.ceilIdx[i]; if ((a >= 0 && flick[a]) || (b >= 0 && flick[b])) this.flickerCells.push(i); });
    }
    for (const ci of this.flickerCells) this.cellFrame[ci] = flickerFrame(time, ci, 2);
    const sky = assets.frame(level.sky);
    const rayLX = dirX - planeX, rayLY = dirY - planeY;
    const rayRX = dirX + planeX, rayRY = dirY + planeY;
    const skyU = new Int32Array(VW);
    for (let x = 0; x < VW; x++) {
      const camX = (2 * x) / VW - 1;
      const ang = player.angle + Math.atan(camX * PLANE);
      skyU[x] = (((Math.floor((ang / TAU) * SKY_W) % SKY_W) + SKY_W) % SKY_W);
    }
    const W = level.w;
    for (let y = 0; y < VH; y++) {
      const floor = y >= horizon;
      const p = floor ? y - horizon + 0.5 : horizon - y - 0.5;
      const rowDist = ((floor ? EYE : 1 - EYE) * PJ) / p;
      const stepX = (rowDist * (rayRX - rayLX)) / VW;
      const stepY = (rowDist * (rayRY - rayLY)) / VW;
      let fx = px + rowDist * rayLX;
      let fy = py + rowDist * rayLY;
      const grid = floor ? this.floorIdx : this.ceilIdx;
      const skyV = Math.max(0, Math.min(SKY_H - 1, SKY_H - 1 - Math.floor((horizon - y) / (1.5 * S))));
      const row = y * VW;
      for (let x = 0; x < VW; x++, fx += stepX, fy += stepY) {
        const cx = Math.floor(fx), cy = Math.floor(fy);
        let ti = -1;
        let L = 0;
        if (cx >= 0 && cy >= 0 && cx < W && cy < level.h) {
          const ci = cy * W + cx;
          ti = grid[ci];
          L = level.light[ci];
        }
        if (ti < 0) {
          if (floor) { buf[row + x] = 0xff0b0a0c; continue; }
          buf[row + x] = sky.data[skyV * sky.w + skyU[x]] | 0xff000000;
          continue;
        }
        const fl = flick[ti];
        const t = fl ? fl[Math.min(fl.length - 1, this.cellFrame[cy * W + cx])] : flatTex[ti];
        const tx = Math.floor((fx - cx) * t.w) & (t.w - 1);
        const ty = Math.floor((fy - cy) * t.h) & (t.h - 1);
        const i = ty * t.w + tx;
        const c = t.data[i];
        if (t.bright[i]) buf[row + x] = glow[row + x] = c | 0xff000000;
        else buf[row + x] = shade(c, this.light(rowDist, L));
      }
    }

    // ---------------------------------------------------------------- walls
    for (let x = 0; x < VW; x++) {
      const camX = (2 * x) / VW - 1;
      const rdx = dirX + planeX * camX, rdy = dirY + planeY * camX;
      const hit = castRay(level, px, py, rdx, rdy, 64);
      if (!hit) { this.zbuf[x] = 1e9; continue; }
      const d = Math.max(hit.dist, 1e-4);
      this.zbuf[x] = d;
      const lineH = PJ / d;
      const top = horizon - (1 - EYE) * lineH;
      const bottom = horizon + EYE * lineH;
      const y0 = Math.max(0, Math.ceil(top));
      const y1 = Math.min(VH, Math.ceil(bottom));
      const id = hit.jamb ? 'int_door_jamb' : hit.id;
      const ci = level.inside(hit.cellX, hit.cellY) ? hit.cellY * W + hit.cellX : -1;
      const fixed = ci >= 0 && !hit.door ? level.wallFrame[ci] : -1;
      const t = fixed >= 0 ? assets.frame(id, null, fixed) : assets.animated(id, time, 2, null, ci);
      const tx = Math.min(t.w - 1, Math.floor(hit.u * t.w));
      // Light from the open cell the ray came from, so a wall is lit like the room in front of it.
      const lx = hit.door ? hit.cellX : hit.cellX - (hit.side === 0 ? Math.sign(rdx) : 0);
      const ly = hit.door ? hit.cellY : hit.cellY - (hit.side === 1 ? Math.sign(rdy) : 0);
      const L = level.inside(lx, ly) ? level.light[ly * W + lx] : level.ambient;
      const s = Math.round(this.light(d, L) * (hit.side === 1 ? SIDE_SHADE : 1));
      const vStep = t.h / lineH;
      let v = (y0 - top) * vStep;
      for (let y = y0; y < y1; y++, v += vStep) {
        const i = Math.min(t.h - 1, Math.floor(v)) * t.w + tx;
        const c = t.data[i];
        const k = y * VW + x;
        if (t.bright[i]) buf[k] = glow[k] = c | 0xff000000;
        else { buf[k] = shade(c, s); glow[k] = 0; }
      }
    }

    // ---------------------------------------------------------------- sprites
    const invDet = 1 / (planeX * dirY - dirX * planeY);
    const sprites = [];
    for (const sp of world.sprites()) {
      const rx = sp.x - px, ry = sp.y - py;
      const tx = invDet * (dirY * rx - dirX * ry);
      const depth = invDet * (-planeY * rx + planeX * ry);
      if (depth < 0.1) continue;
      sprites.push({ sp, tx, depth });
    }
    sprites.sort((a, b) => b.depth - a.depth);
    for (const { sp, tx, depth } of sprites) {
      const t = sp.tex;
      const screenX = (VW / 2) * (1 + tx / depth);
      const scale = (PJ / depth / 64) * (sp.scale || 1); // 64 sprite pixels per world unit
      const sw = t.w * scale, sh = t.h * scale;
      const floorY = horizon + (EYE - (sp.z || 0)) * (PJ / depth);
      const x0 = Math.floor(screenX - sw / 2), y0 = Math.floor(floorY - sh);
      const xs = Math.max(0, x0), xe = Math.min(VW, Math.floor(screenX + sw / 2));
      const ys = Math.max(0, y0), ye = Math.min(VH, Math.floor(floorY));
      if (xs >= xe || ys >= ye) continue;
      const s = sp.fullbright ? 256 : this.light(depth, level.lightAt(sp.x, sp.y));
      for (let x = xs; x < xe; x++) {
        if (this.zbuf[x] < depth) continue;
        const u = Math.min(t.w - 1, Math.floor(((x - x0) / sw) * t.w));
        for (let y = ys; y < ye; y++) {
          const v = Math.min(t.h - 1, Math.floor(((y - y0) / sh) * t.h));
          const i = v * t.w + u;
          const c = t.data[i];
          if ((c >>> 24) < 128) continue;
          const k = y * VW + x;
          if (t.bright[i] || sp.fullbright) buf[k] = glow[k] = c | 0xff000000;
          else { buf[k] = shade(c, s); glow[k] = 0; }
        }
      }
    }

    // ---------------------------------------------------------------- weapon
    const Lp = level.lightAt(px, py);
    const ws = Math.max(140, this.light(0, Lp));
    // The weapon keeps its pixel-art size: each texel covers S x S view pixels.
    for (const layer of player.weaponLayers(world)) {
      const t = layer.tex;
      const ox = Math.round(((VIEW_W - t.w) / 2 + layer.dx) * S);
      const oy = Math.round((VIEW_H - t.h + layer.dy) * S);
      const ys = Math.max(0, oy), ye = Math.min(VH, oy + t.h * S);
      const xs = Math.max(0, ox), xe = Math.min(VW, ox + t.w * S);
      for (let sy = ys; sy < ye; sy++) {
        const row = ((sy - oy) / S | 0) * t.w;
        for (let sx = xs; sx < xe; sx++) {
          const i = row + ((sx - ox) / S | 0);
          const c = t.data[i];
          if ((c >>> 24) < 128) continue;
          const k = sy * VW + sx;
          if (t.bright[i] || layer.fullbright) buf[k] = glow[k] = c | 0xff000000;
          else { buf[k] = shade(c, ws); glow[k] = 0; }
        }
      }
    }

    // ---------------------------------------------------------------- screen tints
    for (const tint of player.tints()) this.tint(tint);
  }

  /** Blend a colour over the 3D view. */
  tint({ r, g, b, a }) {
    if (a <= 0) return;
    const k = Math.round(Math.min(1, a) * 256), ik = 256 - k;
    const buf = this.view;
    for (let i = 0; i < buf.length; i++) {
      const c = buf[i];
      const cr = ((c & 255) * ik + r * k) >> 8;
      const cg = (((c >>> 8) & 255) * ik + g * k) >> 8;
      const cb = (((c >>> 16) & 255) * ik + b * k) >> 8;
      buf[i] = ((255 << 24) | (cb << 16) | (cg << 8) | cr) >>> 0;
    }
  }

  /** Draw a texture at a fixed screen position (HUD, overlays). */
  blit(t, ox, oy) {
    for (let y = 0; y < t.h; y++) {
      const sy = oy + y;
      if (sy < 0 || sy >= SCREEN_H) continue;
      for (let x = 0; x < t.w; x++) {
        const sx = ox + x;
        if (sx < 0 || sx >= SCREEN_W) continue;
        const c = t.data[y * t.w + x];
        if ((c >>> 24) < 128) continue;
        this.buf[sy * SCREEN_W + sx] = c | 0xff000000;
      }
    }
  }
}
