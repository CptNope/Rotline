// Colour helpers. Pixels are Uint32 in the canvas ImageData layout on
// little-endian machines: 0xAABBGGRR.

import { COLORS } from '../../tools/palette.mjs';

export const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
export const red = (c) => c & 255;
export const green = (c) => (c >>> 8) & 255;
export const blue = (c) => (c >>> 16) & 255;
export const alpha = (c) => c >>> 24;

const BY_NAME = new Map(COLORS.map(({ name, rgb }) => [name, pack(rgb[0], rgb[1], rgb[2])]));

/** Palette colour by name, e.g. P('g2'). */
export function P(name) {
  const c = BY_NAME.get(name);
  if (c === undefined) throw new Error(`Unknown palette colour ${name}`);
  return c;
}

/** Packed colours of the fullbright ramp; the engine never darkens these. */
export const FULLBRIGHT = new Set(
  COLORS.filter((c) => c.fullbright).map(({ rgb }) => pack(rgb[0], rgb[1], rgb[2])),
);

export const TRANSPARENT = 0;

/** Multiply a colour by s (0..256 fixed point). Alpha is forced opaque. */
export function shade(c, s) {
  const r = ((c & 255) * s) >> 8;
  const g = (((c >>> 8) & 255) * s) >> 8;
  const b = (((c >>> 16) & 255) * s) >> 8;
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}
