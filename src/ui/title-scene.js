// The layered title screen (docs/ART_BIBLE.md#intro-and-title-screen): four layers
// that drift at their own speeds as the camera slides slowly sideways, and two
// floodlight beams swept from the lamps on the wall's towers. Until every layer's
// art exists, the game draws the single picture ui_title_bg instead.

import { SCREEN_H, SCREEN_W } from '../config.js';

/** Back to front, with how far each drifts (pixels each way). The survivor barely moves. */
export const TITLE_LAYERS = [
  { id: 'ui_title_sky', drift: 2 },
  { id: 'ui_title_city', drift: 4 },
  { id: 'ui_title_wall', drift: 7 },
  { id: 'ui_title_survivor', drift: 1 },
];
export const TITLE_BEAM = 'ui_title_beam';
export const TITLE_IDS = [...TITLE_LAYERS.map((l) => l.id), TITLE_BEAM];

const DRIFT_PERIOD = 28; // seconds for the camera to slide across and back
const BEAM_STRENGTH = 0.55; // how much of the beam's colour adds to what's under it
// Where the lamps are if the wall layer doesn't show them clearly: a third and three quarters across.
const FALLBACK_LAMPS = [{ x: 128, y: 120 }, { x: 288, y: 120 }];

/**
 * The two lamp positions on the wall layer: the highest bright pixel in its left
 * half and in its right half. Lamps glow, so they're the brightest things up top.
 */
export function findLamps(wall) {
  const lamps = [];
  for (const [x0, x1] of [[0, wall.w >> 1], [wall.w >> 1, wall.w]]) {
    let found = null;
    for (let y = 0; y < wall.h && !found; y++) {
      for (let x = x0; x < x1; x++) {
        if (bright(wall.data[y * wall.w + x])) {
          let end = x; // centre of the lamp's bright run on this row
          while (end + 1 < x1 && bright(wall.data[y * wall.w + end + 1])) end++;
          found = { x: (x + end) >> 1, y };
          break;
        }
      }
    }
    lamps.push(found);
  }
  return lamps.map((l, i) => l || FALLBACK_LAMPS[i]);
}

function bright(c) {
  if ((c >>> 24) < 128) return false;
  return 0.3 * (c & 255) + 0.59 * ((c >>> 8) & 255) + 0.11 * ((c >>> 16) & 255) >= 200;
}

/** Sideways camera position at time t, -1..1. */
export const cameraAt = (t) => Math.sin((t / DRIFT_PERIOD) * Math.PI * 2);

/** Beam angles (radians from straight up) at time t: two slow sweeps, out of step. */
export function beamAngles(t) {
  return [-0.22 + 0.32 * Math.sin(t * 0.55), 0.22 + 0.32 * Math.sin(t * 0.43 + 2.1)];
}

export class TitleScene {
  constructor(assets) {
    this.assets = assets;
    this.lamps = null;
  }

  /** True once every layer and the beam have real art. */
  ready() {
    return TITLE_IDS.every((id) => this.assets.has(id) && !this.assets.frame(id).placeholder);
  }

  draw(buf, t) {
    const cam = cameraAt(t);
    const frames = TITLE_LAYERS.map((l) => this.assets.frame(l.id));
    this.lamps ||= findLamps(frames[2]);
    TITLE_LAYERS.forEach((l, i) => {
      drawLayer(buf, frames[i], Math.round(cam * l.drift), i === 0);
      if (i === 2) { // the beams come from the wall's lamps, so they move with it and sit behind the survivor
        const dx = Math.round(cam * l.drift);
        const beam = this.assets.frame(TITLE_BEAM);
        beamAngles(t).forEach((a, j) => drawBeam(buf, beam, this.lamps[j].x + dx, this.lamps[j].y, a));
      }
    });
  }
}

/** Draw a layer shifted `dx` pixels; the edge column repeats into any gap, so no seam shows. */
export function drawLayer(buf, frame, dx, opaque) {
  const w = frame.w, h = Math.min(frame.h, SCREEN_H), d = frame.data;
  for (let y = 0; y < h; y++) {
    const row = y * w, o = y * SCREEN_W;
    for (let x = 0; x < SCREEN_W; x++) {
      let sx = x - dx;
      sx = sx < 0 ? 0 : sx >= w ? w - 1 : sx;
      const c = d[row + sx];
      if (opaque || (c >>> 24) >= 128) buf[o + x] = (c | 0xff000000) >>> 0;
    }
  }
}

/**
 * Add a floodlight beam: the frame's bottom centre sits on the lamp and it points
 * `angle` radians away from straight up. Additive, so it lights what it crosses.
 */
export function drawBeam(buf, frame, lx, ly, angle) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const px = frame.w / 2, py = frame.h - 1; // pivot: bottom centre
  // Bounding box of the rotated frame.
  const corners = [[-px, -py], [frame.w - px, -py], [-px, 1], [frame.w - px, 1]]
    .map(([u, v]) => [lx + u * cos - v * sin, ly + u * sin + v * cos]);
  const xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(SCREEN_W - 1, Math.ceil(Math.max(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(SCREEN_H - 1, Math.ceil(Math.max(...ys)));
  const k = Math.round(BEAM_STRENGTH * 256);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      // Screen to frame: rotate back by -angle around the lamp.
      const ox = x + 0.5 - lx, oy = y + 0.5 - ly;
      const u = Math.floor(ox * cos + oy * sin + px), v = Math.floor(-ox * sin + oy * cos + py);
      if (u < 0 || v < 0 || u >= frame.w || v >= frame.h) continue;
      const c = frame.data[v * frame.w + u];
      if ((c >>> 24) < 128) continue;
      const i = y * SCREEN_W + x, b = buf[i];
      const r = Math.min(255, (b & 255) + (((c & 255) * k) >> 8));
      const g = Math.min(255, ((b >>> 8) & 255) + ((((c >>> 8) & 255) * k) >> 8));
      const bl = Math.min(255, ((b >>> 16) & 255) + ((((c >>> 16) & 255) * k) >> 8));
      buf[i] = ((255 << 24) | (bl << 16) | (g << 8) | r) >>> 0;
    }
  }
}
