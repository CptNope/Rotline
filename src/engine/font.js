// A 3 x 5 bitmap font, so text stays crisp at 384 x 216. Placeholder until
// the hand-drawn ui_font_small / ui_font_big sheets exist.

export const GLYPHS = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111',
  4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010',
  8: '111101111101111', 9: '111101111001111',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  ' ': '000000000000000', '.': '000000000000010', ',': '000000000010100', '!': '010010010000010',
  '?': '111001010000010', ':': '000010000010000', '-': '000000111000000', '+': '000010111010000',
  '/': '001001010100100', '%': '101001010100101', "'": '010010000000000', '(': '001010010010001',
  ')': '100010010010100', _: '000000000000111', '>': '100010001010100', '<': '001010100010001',
  '=': '000111000111000', '#': '101111101111101', '[': '011010010010011', ']': '110010010010110',
  '*': '000101010101000',
};

export const GLYPH_W = 3;
export const GLYPH_H = 5;
export const ADVANCE = 4;

/** Width in pixels of `text` at `scale`. */
export const textWidth = (text, scale = 1) => Math.max(0, String(text).length * ADVANCE * scale - scale);

/**
 * Draw text into a Uint32 pixel buffer.
 * Unknown characters draw as blanks; lowercase is drawn as uppercase.
 */
export function drawText(buf, bufW, bufH, text, x, y, color, scale = 1) {
  let cx = Math.round(x);
  const top = Math.round(y);
  for (const ch of String(text).toUpperCase()) {
    const g = GLYPHS[ch] || GLYPHS[' '];
    for (let gy = 0; gy < GLYPH_H; gy++) {
      for (let gx = 0; gx < GLYPH_W; gx++) {
        if (g[gy * GLYPH_W + gx] !== '1') continue;
        for (let sy = 0; sy < scale; sy++) {
          const py = top + gy * scale + sy;
          if (py < 0 || py >= bufH) continue;
          for (let sx = 0; sx < scale; sx++) {
            const px = cx + gx * scale + sx;
            if (px >= 0 && px < bufW) buf[py * bufW + px] = color;
          }
        }
      }
    }
    cx += ADVANCE * scale;
  }
}
