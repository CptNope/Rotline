// A Texture is a width x height block of packed pixels plus a mask of which
// pixels are fullbright (never darkened) and whether any pixel is see-through.

import { FULLBRIGHT, alpha } from './color.js';
import { drawText } from './font.js';

export class Texture {
  constructor(w, h, data = new Uint32Array(w * h)) {
    this.w = w;
    this.h = h;
    this.data = data;
    this.bright = null; // Uint8Array, built by finalize()
    this.hasAlpha = false;
    this.placeholder = false;
  }

  /** Call after the pixels are final: builds the fullbright mask and alpha flag. */
  finalize() {
    const n = this.data.length;
    this.bright = new Uint8Array(n);
    this.hasAlpha = false;
    for (let i = 0; i < n; i++) {
      const c = this.data[i];
      if (alpha(c) < 255) this.hasAlpha = true;
      if (FULLBRIGHT.has(c >>> 0)) this.bright[i] = 1;
    }
    return this;
  }

  /**
   * Opaque vertical span of column x: [top, bottom] in texels, or null if the
   * column is empty. Cached; used for pixel-accurate hit tests.
   */
  span(x) {
    if (!this.spans) {
      this.spans = new Int16Array(this.w * 2).fill(-1);
      for (let cx = 0; cx < this.w; cx++) {
        for (let y = 0; y < this.h; y++) {
          if ((this.data[y * this.w + cx] >>> 24) < 128) continue;
          if (this.spans[cx * 2] < 0) this.spans[cx * 2] = y;
          this.spans[cx * 2 + 1] = y;
        }
      }
    }
    const top = this.spans[x * 2];
    return top < 0 ? null : [top, this.spans[x * 2 + 1]];
  }

  // ------------------------------------------------------------ drawing helpers
  set(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c;
  }

  fill(c) {
    this.data.fill(c);
    return this;
  }

  rect(x, y, w, h, c) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w)), y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) this.data.fill(c, py * this.w + x0, py * this.w + x1);
    return this;
  }

  /** Rectangle that wraps around the edges (for tileable textures). */
  wrapRect(x, y, w, h, c) {
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const tx = (((x + px) % this.w) + this.w) % this.w;
        const ty = (((y + py) % this.h) + this.h) % this.h;
        this.data[ty * this.w + tx] = c;
      }
    }
    return this;
  }

  circle(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        if (dx * dx + dy * dy <= r2) this.set(x, y, c);
      }
    }
    return this;
  }

  line(x0, y0, x1, y1, c) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      this.set(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), c);
    }
    return this;
  }

  text(str, x, y, c, scale = 1) {
    drawText(this.data, this.w, this.h, str, x, y, c, scale);
    return this;
  }

  /** Mirror left-right (used for the right-hand view of 5-angle sprites later). */
  mirrored() {
    const t = new Texture(this.w, this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) t.data[y * this.w + x] = this.data[y * this.w + (this.w - 1 - x)];
    }
    t.placeholder = this.placeholder;
    return t.finalize();
  }
}
