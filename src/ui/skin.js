// Dresses the HTML menus in the game's own art: nine-slice frames from ui_panel,
// ui_button and ui_slider as CSS border-images, the checkbox, knob and cursor as
// backgrounds, and labels in the ui_font_small pixel font. The menus stay real HTML
// (ADR 0015): the pixel text is a mask over the element's colour, and the words are
// still there for screen readers. See docs/ART_BIBLE.md#menus-and-ui.

import { GLYPHS, GLYPH_W, GLYPH_H } from '../engine/font.js';

/** The art the menus wear: load these before the first menu opens. */
export const MENU_IDS = ['ui_panel', 'ui_button', 'ui_slider', 'ui_slider_knob', 'ui_checkbox', 'ui_menu_cursor', 'ui_font_small', 'ui_icons_touch'];

// What the pixel font can't draw, as what it can.
const SWAP = { '–': '-', '—': '-', '…': '...', '×': 'X', '→': '>', '←': '<', '·': '.', '’': "'", '‘': "'", '“': '"', '”': '"', '▶': '>', 'é': 'E' };

/**
 * The glyphs to set text in: the ui_font_small sheet (8 × 8 cells, ASCII from the
 * space, 16 to a row) once it's drawn, or the built-in 3 × 5 font until then.
 * Each glyph is trimmed to its inked columns, so the text is proportional.
 */
export function fontFrom(sheet) {
  const glyphs = new Map();
  if (sheet && !sheet.placeholder && sheet.w >= 128 && sheet.h >= 48) {
    const cols = Math.floor(sheet.w / 8);
    for (let code = 33; code < 128; code++) {
      const i = code - 32, ox = (i % cols) * 8, oy = Math.floor(i / cols) * 8;
      if (oy + 8 > sheet.h) break;
      let left = 8, right = -1;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        if ((sheet.data[(oy + y) * sheet.w + ox + x] >>> 24) < 128) continue;
        left = Math.min(left, x); right = Math.max(right, x);
      }
      if (right < 0) continue;
      const w = right - left + 1;
      const bits = new Uint8Array(w * 8);
      for (let y = 0; y < 8; y++) for (let x = 0; x < w; x++) bits[y * w + x] = (sheet.data[(oy + y) * sheet.w + ox + left + x] >>> 24) >= 128 ? 1 : 0;
      glyphs.set(String.fromCharCode(code), { w, bits });
    }
    return { h: 8, space: 3, gap: 1, glyphs };
  }
  for (const [ch, s] of Object.entries(GLYPHS)) {
    if (ch === ' ') continue;
    glyphs.set(ch, { w: GLYPH_W, bits: Uint8Array.from(s, (b) => (b === '1' ? 1 : 0)) });
  }
  return { h: GLYPH_H, space: 3, gap: 1, glyphs };
}

/** Text as the font draws it: uppercase, with characters it lacks swapped or dropped. */
export function fontText(font, text) {
  let out = '';
  for (const ch of String(text).toUpperCase()) {
    const c = SWAP[ch] ?? ch;
    for (const k of c) if (k === ' ' || font.glyphs.has(k)) out += k;
  }
  return out;
}

/** Width in font pixels of one word (no spaces). */
export function wordWidth(font, word) {
  let w = 0;
  for (const ch of word) w += font.glyphs.get(ch).w + font.gap;
  return Math.max(0, w - font.gap);
}

/** One word as a 1-bit bitmap, font pixels: { w, h, bits }. */
export function setWord(font, word) {
  const w = wordWidth(font, word), h = font.h;
  const bits = new Uint8Array(Math.max(1, w * h));
  let x0 = 0;
  for (const ch of word) {
    const g = font.glyphs.get(ch);
    for (let y = 0; y < h; y++) for (let x = 0; x < g.w; x++) if (g.bits[y * g.w + x]) bits[y * w + x0 + x] = 1;
    x0 += g.w + font.gap;
  }
  return { w, h, bits };
}

// ---------------------------------------------------------------- in the page

const CSS = `
#menu { --px: 2px; }
#menu.px3 { --px: 3px; }
#menu .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
#menu .pxt { font-size: 0; line-height: 0; display: inline; }
#menu .pxt > i { display: inline-block; vertical-align: middle; background-color: currentColor;
  -webkit-mask: var(--m) no-repeat 0 0 / 100% 100%; mask: var(--m) no-repeat 0 0 / 100% 100%; }
#menu .pxt > i + i { margin-left: calc(var(--px) * var(--s, 1) * var(--sp)); }
#menu.skinned .panel { border: calc(var(--px) * 8) solid transparent; border-image: var(--rl-panel) 8 fill / calc(var(--px) * 8) stretch;
  background: none; box-shadow: 0 12px 40px rgba(0, 0, 0, .6); image-rendering: pixelated; padding: 10px 16px; width: min(420px, 100%); }
#menu.skinned .panel.wide { width: min(700px, 100%); }
#menu.skinned .panel.ending { border-image: var(--rl-panel) 8 / calc(var(--px) * 8) stretch;
  background: rgba(11, 10, 12, .74); background-clip: padding-box; }
/* The title has no panel: the buttons stand on the scene, under the logo. */
#menu.skinned .panel.title { border: 0; border-image: none; background: none; box-shadow: none; width: min(330px, 100%); padding: 0; margin-bottom: 3vh; overflow: visible; }
#menu.skinned .panel.title nav { gap: 4px; }
#menu.skinned .panel.title button { padding-top: 1px; padding-bottom: 1px; }
#menu.skinned .panel.title .tag, #menu.skinned .panel.title .foot { color: var(--text); filter: drop-shadow(2px 2px 0 #0B0A0C); }
#menu.skinned .panel.title .foot { color: var(--dim); }
@media (max-height: 560px) {
  #menu.skinned .panel.title { width: min(600px, 100%); margin-bottom: 2vh; }
  #menu.skinned .panel.title nav { grid-template-columns: 1fr 1fr; }
  #menu.skinned .panel.title .tag, #menu.skinned .panel.title .foot { display: none; }
}
#menu.skinned button { border: calc(var(--px) * 4) solid transparent; border-image: var(--rl-button) 4 fill / calc(var(--px) * 4) stretch;
  background: none; image-rendering: pixelated; padding: 3px 8px; min-height: calc(var(--px) * 16); }
#menu.skinned button:hover { border-color: transparent; filter: brightness(1.25); }
#menu.skinned button:focus, #menu.skinned button:focus-visible { background: none; border-color: transparent; border-image-source: var(--rl-button-chosen); color: #0B0A0C; filter: none; }
#menu.skinned .segmented button.on { background: none; border-image-source: var(--rl-button-on); color: var(--hot); }
#menu.skinned .segmented button.on:focus { border-image-source: var(--rl-button-chosen); color: #0B0A0C; }
#menu.skinned .segmented button { margin-left: 0; }
#menu.skinned .segmented { gap: 2px; }
#menu.skinned button[disabled] { opacity: .4; cursor: default; filter: none; }
#menu.skinned button:focus::before { content: ""; display: inline-block; vertical-align: middle; width: calc(var(--px) * 16); height: calc(var(--px) * 16);
  margin: calc(var(--px) * -4) calc(var(--px) * 3) calc(var(--px) * -4) calc(var(--px) * -4);
  background: var(--rl-cursor) 0 0 / 200% 100% no-repeat; image-rendering: pixelated; animation: rl-spin .36s steps(1) infinite; }
#menu.skinned .actions button:focus::before, #menu.skinned nav.row button:focus::before, #menu.skinned .segmented button:focus::before,
#menu.skinned .seed button:focus::before { content: none; }
@keyframes rl-spin { 50% { background-position: 100% 0; } }
#menu.skinned input[type="text"] { border: calc(var(--px) * 4) solid transparent; border-image: var(--rl-button) 4 fill / calc(var(--px) * 4) stretch; background: none; image-rendering: pixelated; }
#menu.skinned input[type="text"]:focus-visible { outline: none; border-image-source: var(--rl-button-on); }
#menu.skinned input[type="range"] { -webkit-appearance: none; appearance: none; background: none; height: calc(var(--px) * 12); margin: 0; }
#menu.skinned input[type="range"]::-webkit-slider-runnable-track { height: calc(var(--px) * 8); box-sizing: border-box;
  border: calc(var(--px) * 3) solid transparent; border-image: var(--rl-slider) 3 fill / calc(var(--px) * 3) stretch; image-rendering: pixelated; }
#menu.skinned input[type="range"]::-moz-range-track { height: calc(var(--px) * 8); box-sizing: border-box;
  border: calc(var(--px) * 3) solid transparent; border-image: var(--rl-slider) 3 fill / calc(var(--px) * 3) stretch; image-rendering: pixelated; }
#menu.skinned input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: calc(var(--px) * 8); height: calc(var(--px) * 12);
  margin-top: calc(var(--px) * -5); border: 0; border-radius: 0; background: var(--rl-knob) 0 0 / 100% 100%; image-rendering: pixelated; }
#menu.skinned input[type="range"]::-moz-range-thumb { width: calc(var(--px) * 8); height: calc(var(--px) * 12); border: 0; border-radius: 0;
  background: var(--rl-knob) 0 0 / 100% 100%; image-rendering: pixelated; }
#menu.skinned input[type="range"]:focus-visible { outline: none; }
#menu.skinned input[type="range"]:focus-visible::-webkit-slider-thumb { filter: brightness(1.4) drop-shadow(0 0 3px var(--hot)); }
#menu.skinned input[type="checkbox"] { -webkit-appearance: none; appearance: none; margin: 0; width: calc(var(--px) * 12); height: calc(var(--px) * 12);
  background: var(--rl-check) 0 0 / 200% 100% no-repeat; image-rendering: pixelated; cursor: pointer; }
#menu.skinned input[type="checkbox"]:checked { background-position: 100% 0; }
#menu.skinned input[type="checkbox"]:focus-visible { outline: 2px solid var(--hot); outline-offset: 2px; }
#menu.skinned h1, #menu.skinned h2, #menu.skinned h3 { text-shadow: none; }
#menu.skinned h2 { margin: 4px 0 10px; }
#menu.skinned h3 { margin: 16px 0 8px; }
#menu.skinned .label { margin: 12px 0 6px; }
#menu.skinned .setting { grid-template-columns: 1fr 180px 64px; }
#menu.skinned .setting.toggle { grid-template-columns: 1fr auto; }
#menu.skinned th { padding-right: 14px; }
`;

// How big each kind of text is, in font pixels per art pixel step: headings bigger.
const SIZES = [['h1', 3], ['h2', 2], ['h3', 1], ['button', 1], ['.label', 1], ['.tag', 1], ['th', 1], ['output', 1], ['.setting > span', 1], ['.name', 1], ['.seed .label', 1]];

export class Skin {
  /** @param assets the game's AssetStore; @param root the menu element */
  constructor(assets, root) {
    this.assets = assets;
    this.root = root;
    this.words = new Map(); // word mask URLs, by font scale and word
    if (!document.getElementById('rl-skin')) {
      const style = document.createElement('style');
      style.id = 'rl-skin';
      style.textContent = CSS;
      document.head.append(style);
    }
    this.refresh();
  }

  /** Remake the CSS images from the current art (call again when art loads). */
  refresh() {
    const a = this.assets, f = (id, i = 0) => a.frame(id, null, i);
    const set = (name, url) => document.documentElement.style.setProperty(name, `url("${url}")`);
    set('--rl-panel', url(f('ui_panel')));
    set('--rl-button', url(f('ui_button', 0)));
    set('--rl-button-chosen', url(f('ui_button', 1)));
    set('--rl-button-on', url(f('ui_button', 2)));
    set('--rl-slider', url(f('ui_slider')));
    set('--rl-knob', url(f('ui_slider_knob')));
    set('--rl-check', url(f('ui_checkbox', 0), f('ui_checkbox', 1)));
    set('--rl-cursor', url(f('ui_menu_cursor', 0), f('ui_menu_cursor', 1)));
    this.font = fontFrom(f('ui_font_small'));
    this.words.clear();
    this.root.classList.add('skinned');
  }

  /** After the menu builds a screen: pick the scale and set its labels in the pixel font. */
  dress(panel) {
    this.root.classList.toggle('px3', innerHeight >= 1000 && innerWidth >= 1100);
    const done = new Set();
    for (const [sel, size] of SIZES) {
      for (const e of panel.querySelectorAll(sel)) {
        if (done.has(e)) continue;
        done.add(e);
        this.set(e, null, size);
      }
    }
  }

  /**
   * Set an element's own text (not its children's) in the pixel font. With `text`,
   * replace it first: use this to change a label that's already dressed.
   */
  set(e, text = null, size = Number(e.dataset.pxs) || 1) {
    e.dataset.pxs = size;
    if (text != null) {
      for (const n of [...e.childNodes]) if (n.nodeType === 3 || n.classList?.contains('pxt') || n.classList?.contains('sr')) n.remove();
      e.prepend(document.createTextNode(String(text)));
    }
    for (const n of [...e.childNodes]) {
      if (n.nodeType !== 3 || !n.data.trim()) continue;
      const words = fontText(this.font, n.data).split(/\s+/).filter(Boolean);
      if (!words.length) continue;
      const sr = document.createElement('span');
      sr.className = 'sr';
      sr.textContent = n.data;
      const px = document.createElement('span');
      px.className = 'pxt';
      px.setAttribute('aria-hidden', 'true');
      px.style.setProperty('--s', size);
      px.style.setProperty('--sp', this.font.space + this.font.gap * 2);
      for (const w of words) {
        const m = this.word(w);
        const i = document.createElement('i');
        i.style.cssText = `--m:url("${m.url}");width:calc(var(--px) * ${size * m.w});height:calc(var(--px) * ${size * m.h})`;
        px.append(i, document.createTextNode(' '));
      }
      n.replaceWith(sr, px);
    }
  }

  word(w) {
    let m = this.words.get(w);
    if (!m) {
      const b = setWord(this.font, w);
      const c = document.createElement('canvas');
      c.width = b.w; c.height = b.h;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(b.w, b.h);
      for (let k = 0; k < b.bits.length; k++) if (b.bits[k]) img.data[k * 4 + 3] = 255;
      ctx.putImageData(img, 0, 0);
      m = { url: c.toDataURL(), w: b.w, h: b.h };
      this.words.set(w, m);
    }
    return m;
  }
}

/** Frames side by side as one PNG data URL, at their own pixel size. */
export function url(...texes) {
  const w = texes.reduce((s, t) => s + t.w, 0), h = Math.max(...texes.map((t) => t.h));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  let x = 0;
  for (const t of texes) {
    const img = ctx.createImageData(t.w, t.h);
    new Uint32Array(img.data.buffer).set(t.data);
    ctx.putImageData(img, x, 0);
    x += t.w;
  }
  return c.toDataURL();
}
