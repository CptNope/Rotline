// The story intro: six full-screen cards with a slow push-in, a crossfade between
// them and a caption typed over the bottom fifth (docs/ART_BIBLE.md#intro-and-title-screen).
// It plays before the first New game and from Intro on the title screen.
// Any key or click skips to the next card; Esc skips the rest.
//
// Drawn into the renderer's 384 x 216 HUD layer, like the title screen.

import { SCREEN_H, SCREEN_W } from '../config.js';
import { drawText, textWidth } from '../engine/font.js';
import { P } from '../engine/color.js';

/** The cards in order, with the captions the game types. tools/asset-source.mjs gives the art the same captions. */
export const INTRO_CARDS = [
  { id: 'ui_intro_bloom', caption: 'Eleven years ago, something bloomed under St. Agnes Hospital.' },
  { id: 'ui_intro_rise', caption: 'We called it the Rot. The dead got up and kept walking.' },
  { id: 'ui_intro_wall', caption: 'The army ringed the city with a wall and floodlights. The Rotline.' },
  { id: 'ui_intro_fall', caption: 'Then the Rotline fell, and nobody came back for the rest of us.' },
  { id: 'ui_intro_years', caption: 'Eleven winters of scavenging. Then the radio spoke.' },
  { id: 'ui_intro_road', caption: 'Evac flies from beyond the wall. Seven zones away.' },
];

export const CARD_TIME = 5.5; // seconds on screen, counted from the start of its fade in
export const FADE_IN = 0.8; // the first card, up from black
export const CROSSFADE = 0.8; // each card into the next, at the end of the earlier card's time
export const TYPE_DELAY = 0.6; // the caption starts this long into a card
export const TYPE_RATE = 32; // characters per second
export const PUSH = 0.05; // how far each card zooms in over its time (5%)

/**
 * What the screen shows `t` seconds into an intro of `n` cards:
 * the card, how far into it, the next card blending over it, the brightness
 * and how many caption characters are typed. `done` once the last card has had its time.
 */
export function introState(t, n) {
  const total = n * CARD_TIME;
  if (n === 0 || t >= total) return { done: true };
  const card = Math.min(n - 1, Math.floor(t / CARD_TIME));
  const local = t - card * CARD_TIME;
  const blendStart = CARD_TIME - CROSSFADE;
  // The last card doesn't fade: it cuts straight to the title (or the level) on the same view.
  const blend = card < n - 1 && local > blendStart ? (local - blendStart) / CROSSFADE : 0;
  const bright = card === 0 ? Math.min(1, local / FADE_IN) : 1;
  const chars = Math.max(0, Math.floor((local - TYPE_DELAY) * TYPE_RATE));
  return { done: false, card, local, blend, bright, chars };
}

/** Time at which card `i` starts, for skipping. */
export const cardStart = (i) => i * CARD_TIME;

export class Intro {
  /**
   * @param {object[]} cards  [{ frame, caption }] with the textures already loaded
   * @param {function} onDone  called once, when it ends or is skipped
   */
  constructor(cards, onDone) {
    this.cards = cards;
    this.onDone = onDone;
    this.t = 0;
    this.finished = false;
  }

  update(dt) {
    if (this.finished) return;
    this.t += dt;
    if (introState(this.t, this.cards.length).done) this.finish();
  }

  /** Any key or click: the next card, or the end on the last one. */
  next() {
    const s = introState(this.t, this.cards.length);
    if (s.done) return;
    // Mid-crossfade, the next card is already on screen: skip past it too.
    const i = s.card + (s.blend > 0.5 ? 2 : 1);
    if (i >= this.cards.length) this.finish();
    else this.t = cardStart(i) + 0.001;
  }

  finish() {
    if (this.finished) return;
    this.finished = true;
    this.onDone();
  }

  draw(buf) {
    const s = introState(this.t, this.cards.length);
    if (s.done) return;
    const a = this.cards[s.card];
    drawCard(buf, a.frame, 1 + PUSH * (s.local / CARD_TIME), s.bright);
    if (s.blend > 0) {
      const b = this.cards[s.card + 1];
      blendCard(buf, b.frame, 1 + PUSH * ((s.local - CARD_TIME) / CARD_TIME), s.blend);
    }
    shadeCaptionStrip(buf);
    // During a crossfade, the outgoing caption stays and the new one starts on its own card.
    const text = a.caption.slice(0, s.chars);
    const fade = s.blend > 0 ? 1 - s.blend : s.bright;
    if (text && fade > 0.05) drawCaption(buf, text, a.caption, fade);
  }
}

// ---------------------------------------------------------------- drawing

/** Source pixel for screen (x, y) of a card zoomed by `zoom` about a point a little above centre. */
function sampler(frame, zoom) {
  const cx = frame.w / 2, cy = frame.h * 0.45;
  const inv = 1 / Math.max(0.01, zoom);
  const sx = new Int32Array(SCREEN_W), sy = new Int32Array(SCREEN_H);
  for (let x = 0; x < SCREEN_W; x++) sx[x] = clamp(Math.floor(cx + (x + 0.5 - SCREEN_W / 2) * (frame.w / SCREEN_W) * inv), 0, frame.w - 1);
  for (let y = 0; y < SCREEN_H; y++) sy[y] = clamp(Math.floor(cy + (y + 0.5 - SCREEN_H * 0.45) * (frame.h / SCREEN_H) * inv), 0, frame.h - 1);
  return { sx, sy };
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** Draw a card over the whole layer at `bright` (0..1). */
export function drawCard(buf, frame, zoom, bright = 1) {
  const { sx, sy } = sampler(frame, zoom);
  const k = Math.round(clamp(bright, 0, 1) * 256);
  const d = frame.data, w = frame.w;
  for (let y = 0; y < SCREEN_H; y++) {
    const row = sy[y] * w, o = y * SCREEN_W;
    for (let x = 0; x < SCREEN_W; x++) {
      const c = d[row + sx[x]];
      buf[o + x] = k === 256 ? (c | 0xff000000) >>> 0 : mul(c, k);
    }
  }
}

/** Blend a card over what's in the layer, `amount` 0..1. */
export function blendCard(buf, frame, zoom, amount) {
  const { sx, sy } = sampler(frame, zoom);
  const k = Math.round(clamp(amount, 0, 1) * 256), ik = 256 - k;
  const d = frame.data, w = frame.w;
  for (let y = 0; y < SCREEN_H; y++) {
    const row = sy[y] * w, o = y * SCREEN_W;
    for (let x = 0; x < SCREEN_W; x++) buf[o + x] = mix(buf[o + x], d[row + sx[x]], k, ik);
  }
}

const mul = (c, k) => ((255 << 24) | ((((c >>> 16) & 255) * k) >> 8) << 16 | ((((c >>> 8) & 255) * k) >> 8) << 8 | (((c & 255) * k) >> 8)) >>> 0;
const mix = (a, b, k, ik) => ((255 << 24)
  | (((((a >>> 16) & 255) * ik + ((b >>> 16) & 255) * k) >> 8) << 16)
  | (((((a >>> 8) & 255) * ik + ((b >>> 8) & 255) * k) >> 8) << 8)
  | (((a & 255) * ik + (b & 255) * k) >> 8)) >>> 0;

const STRIP = Math.round(SCREEN_H * 0.2); // the bottom fifth
const CAPTION_Y = SCREEN_H - Math.round(STRIP / 2) - 3;

/** Darken the bottom fifth a little more toward the bottom, so the caption reads on any card. */
function shadeCaptionStrip(buf) {
  for (let y = SCREEN_H - STRIP; y < SCREEN_H; y++) {
    const k = 256 - Math.round(((y - (SCREEN_H - STRIP)) / STRIP) * 110);
    const o = y * SCREEN_W;
    for (let x = 0; x < SCREEN_W; x++) buf[o + x] = mul(buf[o + x], k);
  }
}

/** The typed caption, centred on where the whole line will end up, so it doesn't slide as it types. */
function drawCaption(buf, text, full, fade) {
  const x = Math.round((SCREEN_W - textWidth(full)) / 2);
  const ink = mul(P('n6'), Math.round(fade * 256));
  const shadow = P('n0');
  drawText(buf, SCREEN_W, SCREEN_H, text, x + 1, CAPTION_Y + 1, shadow);
  drawText(buf, SCREEN_W, SCREEN_H, text, x, CAPTION_Y, ink);
}
