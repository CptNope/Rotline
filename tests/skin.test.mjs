import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fontFrom, fontText, setWord, wordWidth, MENU_IDS } from '../src/ui/skin.js';
import { Texture } from '../src/engine/texture.js';
import { placeholderAssets } from './helpers.mjs';

test('until the font sheet is drawn, menus set text in the built-in 3 × 5 font', () => {
  const font = fontFrom(placeholderAssets().frame('ui_font_small'));
  assert.equal(font.h, 5);
  assert.equal(wordWidth(font, 'AB'), 7); // 3 + 1 + 3
  assert.equal(fontText(font, 'New game – 1×'), 'NEW GAME - 1X');
});

test('a drawn ui_font_small sheet is read as ASCII from the space, trimmed to each glyph', () => {
  const sheet = new Texture(128, 48);
  const ink = 0xffffffff;
  const cell = (ch) => [((ch.charCodeAt(0) - 32) % 16) * 8, Math.floor((ch.charCodeAt(0) - 32) / 16) * 8];
  // 'I' one pixel wide at column 3, 'M' five wide from column 1.
  { const [x, y] = cell('I'); for (let k = 0; k < 7; k++) sheet.data[(y + k) * 128 + x + 3] = ink; }
  { const [x, y] = cell('M'); for (let c = 1; c <= 5; c++) sheet.data[(y + 6) * 128 + x + c] = ink; }
  const font = fontFrom(sheet);
  assert.equal(font.h, 8);
  assert.equal(font.glyphs.get('I').w, 1);
  assert.equal(font.glyphs.get('M').w, 5);
  assert.equal(fontText(font, 'mix'), 'MI'); // no X in this sheet: dropped
  const word = setWord(font, 'MI');
  assert.equal(word.w, 7);
  assert.equal(word.bits[6 * 7 + 0], 1);
  assert.equal(word.bits[0 * 7 + 6], 1);
});

test('every menu piece has a placeholder of its stated size, with nine-slice borders and flat faces', () => {
  const a = placeholderAssets();
  for (const id of MENU_IDS) assert.ok(a.asset(id), id);
  const panel = a.frame('ui_panel');
  assert.deepEqual([panel.w, panel.h], [48, 48]);
  const face = panel.data[24 * 48 + 24];
  for (let y = 8; y < 40; y++) for (let x = 8; x < 40; x++) assert.equal(panel.data[y * 48 + x], face, `panel face at ${x},${y}`);
  assert.equal(a.frame('ui_button', null, 2).w, 48);
  assert.notEqual(a.frame('ui_button', null, 0).data[8 * 48 + 24], a.frame('ui_button', null, 1).data[8 * 48 + 24], 'chosen looks different');
  assert.notEqual(a.frame('ui_checkbox', null, 0).data[6 * 12 + 6], a.frame('ui_checkbox', null, 1).data[6 * 12 + 6], 'on looks different');
  for (let i = 0; i < 6; i++) assert.ok(a.frame('ui_icons_touch', null, i).data.some((c) => c >>> 24), `touch icon ${i}`);
});
