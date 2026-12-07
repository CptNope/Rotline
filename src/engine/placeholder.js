// Placeholder art. When a PNG listed in the manifest doesn't exist yet, the
// engine draws a stand-in at the right size, in palette colours, shaped like
// what it stands for. Drop the real PNG in and the placeholder disappears; no
// code changes.
//
// Everything here is pure JS (no canvas), so it also runs under node for tests.

import { P, TRANSPARENT } from './color.js';
import { Texture } from './texture.js';

// ------------------------------------------------------------------ helpers
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const has = (s, ...words) => words.some((w) => s.includes(w));

function noise(t, rand, colors, amount) {
  const n = Math.floor(t.w * t.h * amount);
  for (let i = 0; i < n; i++) {
    t.set(Math.floor(rand() * t.w), Math.floor(rand() * t.h), colors[Math.floor(rand() * colors.length)]);
  }
}

/** Add a 1-pixel dark outline around every opaque pixel (sprites only). */
function outline(t, c = P('n0')) {
  const src = t.data.slice();
  for (let y = 0; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) {
      if (src[y * t.w + x] !== TRANSPARENT) continue;
      const n = (x > 0 && src[y * t.w + x - 1]) || (x < t.w - 1 && src[y * t.w + x + 1]) ||
        (y > 0 && src[(y - 1) * t.w + x]) || (y < t.h - 1 && src[(y + 1) * t.w + x]);
      if (n) t.data[y * t.w + x] = c;
    }
  }
}

function label(t, id) {
  const short = id.replace(/^(tex|int)_(z\d_)?/, '');
  t.rect(1, t.h - 8, Math.min(t.w - 2, short.length * 4 + 2), 7, P('n0'));
  t.text(short.slice(0, Math.floor((t.w - 4) / 4)), 2, t.h - 7, P('n5'));
}

// ------------------------------------------------------------------ walls
function wall(t, a, frame, n) {
  const id = a.id;
  const s = `${id} ${a.subject}`.toLowerCase();
  const rand = rng(hash(id));

  if (has(s, 'collapse')) {
    t.fill(P('c1'));
    noise(t, rand, [P('c0'), P('c2')], 0.2);
    const k = frame / Math.max(1, n - 1);
    for (let i = 0; i < 6 + frame * 6; i++) t.line(32, 0, Math.floor(rand() * 64), Math.floor(rand() * 64), P('n0'));
    if (k > 0.5) t.rect(0, 64 * (1 - k), 64, 64, P('c0'));
  } else if (has(s, 'brick')) {
    const ind = has(s, 'industrial', 'soot-black');
    t.fill(ind ? P('n0') : P('r0'));
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 4; col++) {
        const x = col * 16 + (row % 2) * 8;
        const base = ind ? (rand() < 0.5 ? P('n2') : P('n1')) : rand() < 0.5 ? P('r2') : P('r1');
        t.wrapRect(x + 1, row * 8 + 1, 15, 7, base);
        t.wrapRect(x + 1, row * 8 + 1, 15, 1, ind ? P('n3') : P('r3'));
      }
    }
    if (has(s, 'bullet')) for (let i = 0; i < 10; i++) t.circle(rand() * 64, rand() * 48, 1.2, P('n0'));
    if (has(s, 'blood')) for (let i = 0; i < 40; i++) t.set(20 + rand() * 24, 10 + rand() * 30, P('b1'));
    if (has(s, 'tally', 'graffiti')) {
      for (let i = 0; i < 5; i++) t.rect(10 + i * 4, 18, 1, 12, P('b3'));
      t.line(8, 30, 30, 18, P('b3'));
      t.line(40, 40, 56, 40, P('k3')); t.line(56, 40, 52, 36, P('k3')); t.line(56, 40, 52, 44, P('k3'));
    }
    if (has(s, 'hole')) t.circle(32, 34, 14, P('n0'));
    if (has(s, 'crack')) { t.line(30, 0, 26, 30, P('n0')); t.line(26, 30, 34, 63, P('n0')); }
    if (has(s, 'flesh', 'overgrown')) for (let i = 0; i < 10; i++) t.circle(rand() * 64, 40 + rand() * 24, 6, i % 2 ? P('f1') : P('g2'));
  } else if (has(s, 'flesh', 'pustule')) {
    t.fill(P('f0'));
    for (let i = 0; i < 18; i++) t.circle(rand() * 64, rand() * 64, 4 + rand() * 6, rand() < 0.5 ? P('f1') : P('b1'));
    for (let i = 0; i < 6; i++) t.line(rand() * 64, 0, rand() * 64, 63, P('b0'));
    if (has(s, 'pustule')) for (let i = 0; i < 8; i++) t.circle(8 + (i % 4) * 16, 12 + Math.floor(i / 4) * 32, frame ? 4 : 3, P('x3'));
    if (has(s, 'teeth')) for (let i = 0; i < 8; i++) t.rect(8 + i * 6, 30, 3, 5, P('f3'));
    if (has(s, 'pulsing') && frame) noise(t, rand, [P('b2')], 0.05);
  } else if (has(s, 'fungus', 'fungal')) {
    t.fill(has(s, 'concrete') ? P('c1') : P('g0'));
    for (let i = 0; i < 9; i++) t.rect(rand() * 56, rand() * 60, 10, 3, P('g3'));
    for (let i = 0; i < 12; i++) t.line(rand() * 64, 0, rand() * 64, 63, P('n6'));
  } else if (has(s, 'tile')) {
    const subway = has(s, 'subway');
    t.fill(subway ? P('f3') : P('n6'));
    for (let i = 0; i < 64; i += 8) { t.rect(0, i, 64, 1, P('n4')); t.rect(i, 0, 1, 64, P('n4')); }
    t.rect(0, 40, 64, 6, subway ? P('b1') : P('g2'));
    if (has(s, 'blood', 'handprint')) for (let i = 0; i < 4; i++) t.circle(14 + i * 12, 20 + (i % 2) * 6, 3, P('b2'));
    if (has(s, 'crack')) t.line(10, 0, 40, 63, P('n3'));
    noise(t, rand, [P('c3'), P('n5')], 0.06);
  } else if (has(s, 'shutter')) {
    t.fill(P('n3'));
    for (let y = 0; y < 64; y += 4) t.rect(0, y, 64, 1, P('n1'));
    noise(t, rand, [P('r2'), P('r3')], 0.08);
  } else if (has(s, 'corrugated', 'container')) {
    const orange = has(s, 'orange');
    for (let x = 0; x < 64; x++) t.rect(x, 0, 1, 64, x % 6 < 3 ? (orange ? P('r4') : P('r2')) : orange ? P('r3') : P('r1'));
    noise(t, rand, [P('r0'), P('n3')], 0.05);
  } else if (has(s, 'hazard')) {
    t.fill(P('n3'));
    for (let x = -64; x < 64; x += 16) for (let i = 0; i < 8; i++) t.line(x + i, 20, x + i + 24, 44, P('r5'));
    t.rect(0, 16, 64, 4, P('n1')); t.rect(0, 44, 64, 4, P('n1'));
  } else if (has(s, 'plywood', 'wood', 'boarded')) {
    const vertical = !has(s, 'boarded');
    t.fill(has(s, 'plywood') ? P('c2') : P('r2'));
    for (let i = 0; i < 64; i += 16) vertical ? t.rect(i, 0, 1, 64, P('r1')) : t.rect(0, i, 64, 1, P('r1'));
    if (has(s, 'boarded')) {
      t.fill(P('n0'));
      if (frame === 0) for (let i = 0; i < 4; i++) t.rect(0, 8 + i * 14, 64, 8, P('r3'));
      else for (let i = 0; i < 4; i++) t.rect(i * 10, 52 + (i % 2) * 4, 18, 6, P('r2'));
    }
    if (has(s, 'door')) { t.rect(8, 4, 48, 60, P('r3')); t.rect(12, 8, 40, 24, P('r2')); t.rect(12, 36, 40, 24, P('r2')); t.circle(48, 36, 2, P('r5')); }
  } else if (has(s, 'storefront', 'shop window', 'observation window')) {
    t.fill(P('n3'));
    t.rect(4, 4, 56, 52, P('k0'));
    for (let y = 16; y < 56; y += 12) t.rect(6, y, 52, 2, P('n2'));
    for (let i = 0; i < 6; i++) t.line(4 + rand() * 56, 4, 4 + rand() * 56, 56, P('k2'));
  } else if (has(s, 'wallpaper', 'siding')) {
    t.fill(has(s, 'siding') ? P('k3') : P('f2'));
    for (let x = 0; x < 64; x += 8) has(s, 'siding') ? t.rect(0, x, 64, 1, P('k2')) : t.rect(x + 3, 0, 2, 64, P('b1'));
    for (let i = 0; i < 5; i++) t.rect(rand() * 56, rand() * 56, 8, 10, P('c2'));
  } else if (has(s, 'sandbag', 'gabion')) {
    t.fill(P('c0'));
    for (let row = 0; row < 8; row++) for (let col = -1; col < 4; col++) t.wrapRect(col * 18 + (row % 2) * 9 + 1, row * 8 + 1, 16, 6, has(s, 'gabion') ? P('r1') : P('c2'));
    if (has(s, 'gabion')) for (let i = 0; i < 64; i += 8) { t.rect(i, 0, 1, 64, P('n4')); t.rect(0, i, 64, 1, P('n4')); }
  } else if (has(s, 'fence', 'chain')) {
    t.fill(P('n0'));
    for (let i = -64; i < 64; i += 6) { t.line(i, 0, i + 64, 64, P('n5')); t.line(i + 64, 0, i, 64, P('n5')); }
    t.rect(0, 0, 64, 4, P('n4'));
  } else if (has(s, 'tarp', 'sheeting')) {
    t.fill(P('n6'));
    for (let x = 0; x < 64; x += 5) t.rect(x, 0, 1, 64, P('n5'));
    t.circle(32, 30, 10, P('b3')); t.circle(32, 30, 6, P('n6')); t.circle(32, 30, 2, P('b3'));
  } else if (has(s, 'monitor', 'crt', 'terminal')) {
    t.fill(P('n2'));
    const screens = has(s, 'terminal') ? [[12, 12, 40, 28]] : [[4, 6, 26, 20], [34, 6, 26, 20], [4, 34, 26, 20], [34, 34, 26, 20]];
    screens.forEach(([x, y, w, h], i) => {
      t.rect(x - 1, y - 1, w + 2, h + 2, P('n0'));
      const lit = has(s, 'terminal') ? frame === 0 : (i + frame) % 3 === 0;
      t.rect(x, y, w, h, lit ? P('x3') : P('k0'));
      if (lit) for (let ly = y + 3; ly < y + h - 2; ly += 4) t.rect(x + 2, ly, w - 4, 1, P('g1'));
    });
  } else if (has(s, 'furnace')) {
    t.fill(P('n1'));
    t.rect(8, 8, 48, 48, P('n2'));
    const glow = frame ? P('x1') : P('x0');
    t.rect(8, 31, 48, 2, glow); t.rect(31, 8, 2, 48, glow); t.rect(8, 8, 48, 1, glow);
  } else if (has(s, 'alarm')) {
    t.fill(P('c1'));
    t.rect(22, 18, 20, 20, P('n2'));
    t.circle(32, 28, 8, frame ? P('b1') : P('x0'));
    if (!frame) { t.rect(10, 27, 8, 2, P('x0')); t.rect(46, 27, 8, 2, P('x0')); }
  } else if (has(s, 'door', 'jamb', 'blast', 'lever', 'keypad', 'button', 'breaker', 'sign', 'plate', 'machinery', 'vent', 'cabinet', 'pipes', 'garage', 'gauge')) {
    t.fill(P('n3'));
    for (let i = 0; i < 64; i += 16) { t.rect(0, i, 64, 1, P('n1')); }
    for (let x = 4; x < 64; x += 16) for (let y = 4; y < 64; y += 16) t.set(x, y, P('n5'));
    if (has(s, 'green paint')) noise(t, rand, [P('g1'), P('g2')], 0.35);
    if (has(s, 'jamb')) { t.fill(P('n2')); t.rect(0, 0, 4, 64, P('n4')); t.rect(60, 0, 4, 64, P('n4')); }
    if (has(s, 'garage', 'roll-up')) for (let y = 0; y < 64; y += 5) t.rect(0, y, 64, 1, P('r1'));
    if (has(s, 'vent')) for (let y = 10; y < 54; y += 6) t.rect(8, y, 48, 3, P('n0'));
    if (has(s, 'cabinet')) for (let x = 2; x < 64; x += 21) { t.rect(x, 4, 19, 56, P('n5')); t.rect(x + 15, 30, 2, 6, P('n2')); }
    if (has(s, 'pipes')) { t.fill(P('c0')); for (let y = 6; y < 64; y += 14) t.rect(0, y, 64, 7, P('r2')); t.circle(40, 34, 6, P('b2')); }
    if (has(s, 'machinery')) { t.rect(6, 10, 52, 40, P('n2')); t.circle(20, 30, 8, P('n5')); t.circle(44, 30, 8, P('n5')); }
    if (has(s, 'sign')) { t.fill(P('c1')); t.rect(6, 12, 52, 32, P('n4')); t.rect(6, 12, 52, 1, P('n6')); }
    if (has(s, 'blast')) { t.rect(0, 28, 64, 8, P('r5')); for (let x = 6; x < 64; x += 12) t.circle(x, 32, 3, P('n1')); }
    if (has(s, 'wire-glass', 'steel door')) { t.rect(8, 2, 48, 62, P('n4')); t.rect(24, 10, 16, 16, P('k1')); }
    if (has(s, 'security', 'light strip')) {
      t.rect(8, 2, 48, 62, P('n2'));
      const strip = id.includes('blue') ? P('k3') : id.includes('yellow') ? P('x1') : P('b3');
      t.rect(30, 4, 4, 58, strip);
    }
    if (has(s, 'exit')) { t.rect(8, 16, 48, 48, P('n2')); t.rect(14, 2, 36, 12, P('g2')); t.text('EXIT', 24, 5, P('n7')); }
    if (has(s, 'lever')) {
      t.rect(24, 16, 16, 32, P('n1'));
      t.rect(30, frame ? 30 : 6, 4, 18, P('n6')); t.circle(32, frame ? 48 : 6, 4, P('b3'));
    }
    if (has(s, 'keypad', 'reader')) { t.rect(22, 18, 20, 28, P('n1')); t.rect(26, 22, 12, 4, P('n0')); t.circle(32, 38, 3, frame ? P('x3') : P('b3')); }
    if (has(s, 'button')) { t.rect(20, 20, 24, 24, P('n1')); t.circle(32, 32, 8, frame ? P('x0') : P('b1')); }
    if (has(s, 'breaker')) {
      t.fill(P('c1')); t.rect(14, 8, 36, 48, P('n3'));
      for (let i = 0; i < 4; i++) t.rect(20 + i * 7, frame ? 18 : 30, 4, 8, P('n6'));
      if (frame) for (let i = 0; i < 4; i++) t.set(18 + rand() * 28, 44 + rand() * 8, P('x2'));
    }
  } else {
    t.fill(P('c1'));
    noise(t, rand, [P('c0'), P('c2'), P('n2')], 0.25);
    for (let i = 0; i < 64; i += 32) { t.rect(0, i, 64, 1, P('c0')); t.rect(i, 0, 1, 64, P('c0')); }
    for (const [x, y] of [[16, 16], [48, 16], [16, 48], [48, 48]]) t.circle(x, y, 1.5, P('n1'));
    if (has(s, 'rebar', 'cracked')) { t.line(10, 0, 30, 63, P('n0')); t.rect(34, 20, 18, 2, P('r2')); t.rect(34, 30, 18, 2, P('r2')); }
    if (has(s, 'drain')) { t.circle(32, 44, 8, P('n0')); t.rect(24, 44, 16, 20, P('n0')); }
    if (has(s, 'wreck', 'crushed')) for (let i = 0; i < 8; i++) t.rect(rand() * 50, i * 8, 24, 7, [P('r2'), P('k2'), P('n3'), P('b1')][i % 4]);
    if (has(s, 'billboard')) { t.rect(4, 6, 56, 40, P('n6')); noise(t, rand, [P('c3')], 0.1); }
    if (has(s, 'camouflage')) for (let i = 0; i < 30; i++) t.circle(rand() * 64, rand() * 64, 4, [P('g1'), P('c1'), P('r1')][i % 3]);
  }
  label(t, id);
}

// ------------------------------------------------------------------ floors and ceilings
function flat(t, a, frame) {
  const s = `${a.id} ${a.subject}`.toLowerCase();
  const rand = rng(hash(a.id));
  if (has(s, 'drop-ceiling')) {
    t.fill(P('n6'));
    for (let i = 0; i < 64; i += 16) { t.rect(0, i, 64, 1, P('n4')); t.rect(i, 0, 1, 64, P('n4')); }
    if (has(s, 'fluorescent')) t.rect(17, 17, 30, 30, frame ? P('n5') : P('x2'));
    else noise(t, rand, [P('r4')], 0.03);
  } else if (has(s, 'sewer water')) {
    t.fill(P('k1'));
    for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x++) if (Math.sin((x + frame * 4 + y) / 5) > 0.8) t.set(x, y + 2, P('k2'));
  } else if (has(s, 'acid')) {
    t.fill(P('g1'));
    for (let i = 0; i < 10; i++) t.circle((rand() * 64 + frame * 7) % 64, (rand() * 64 + frame * 3) % 64, 2 + (i % 3), P('x3'));
  } else if (has(s, 'flesh')) {
    t.fill(P('f0'));
    for (let i = 0; i < 6; i++) t.line(rand() * 64, 0, rand() * 64, 63, frame ? P('b2') : P('b1'));
  } else if (has(s, 'lane line')) {
    t.fill(P('n2')); noise(t, rand, [P('n1'), P('n3')], 0.3); t.rect(28, 0, 8, 40, P('r5'));
  } else if (has(s, 'asphalt')) {
    t.fill(P('n2')); noise(t, rand, [P('n1'), P('n3')], 0.3);
    if (has(s, 'weed')) for (let i = 0; i < 20; i++) t.set(rand() * 64, rand() * 64, P('g2'));
    t.line(rand() * 64, 0, rand() * 64, 63, P('n0'));
  } else if (has(s, 'sidewalk')) {
    t.fill(P('c2')); noise(t, rand, [P('c1'), P('c3')], 0.15);
    t.rect(0, 0, 64, 1, P('c0')); t.rect(0, 32, 64, 1, P('c0')); t.rect(0, 0, 1, 64, P('c0')); t.rect(32, 0, 1, 64, P('c0'));
  } else if (has(s, 'floorboard', 'wooden', 'joist')) {
    t.fill(P('r2'));
    for (let y = 0; y < 64; y += 8) { t.rect(0, y, 64, 1, P('r0')); t.rect((y * 7) % 64, y, 1, 8, P('r0')); }
    noise(t, rand, [P('r3')], 0.08);
  } else if (has(s, 'carpet')) {
    t.fill(P('b1')); for (let y = 2; y < 64; y += 8) for (let x = 2; x < 64; x += 8) t.set(x, y, P('r3'));
    noise(t, rand, [P('b0')], 0.1);
  } else if (has(s, 'linoleum')) {
    for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 8) t.rect(x, y, 8, 8, ((x + y) / 8) % 2 ? P('n6') : P('n3'));
    if (has(s, 'blood')) for (let i = 0; i < 8; i++) t.rect(10 + i * 5, 20 + i * 2, 6, 3, P('b1'));
  } else if (has(s, 'grate')) {
    t.fill(P('n1')); for (let x = 0; x < 64; x += 4) t.rect(x, 0, 1, 64, P('n2'));
  } else if (has(s, 'diamond')) {
    t.fill(P('n3')); for (let y = 2; y < 64; y += 8) for (let x = 2; x < 64; x += 8) t.line(x + ((y / 8) % 2) * 4, y, x + 3 + ((y / 8) % 2) * 4, y + 2, P('n5'));
  } else if (has(s, 'dirt', 'mud')) {
    t.fill(has(s, 'mud') ? P('r0') : P('r1')); noise(t, rand, [P('r2'), P('c1')], 0.25);
  } else if (has(s, 'grass')) {
    t.fill(P('c1')); noise(t, rand, [P('g1'), P('r3'), P('c2')], 0.4);
  } else if (has(s, 'pipes')) {
    t.fill(P('n1')); for (let y = 4; y < 64; y += 16) { t.rect(0, y, 64, 8, P('n2')); t.rect(0, y, 64, 1, P('n3')); }
  } else if (has(s, 'corrugated')) {
    for (let x = 0; x < 64; x++) t.rect(x, 0, 1, 64, x % 6 < 3 ? P('n3') : P('n2'));
  } else if (has(s, 'fungal')) {
    t.fill(P('g0')); for (let i = 0; i < 12; i++) t.circle(rand() * 64, rand() * 64, 3, P('g2'));
  } else {
    t.fill(P('c1')); noise(t, rand, [P('c0'), P('c2')], 0.2);
    if (has(s, 'crack')) t.line(0, 20, 63, 44, P('c0'));
  }
}

// ------------------------------------------------------------------ sky
function sky(t, a) {
  const s = a.subject.toLowerCase();
  const rand = rng(hash(a.id));
  const bands = has(s, 'green', 'toxic')
    ? ['g0', 'g1', 'g2', 'g3', 'g4']
    : has(s, 'night', 'rain') ? ['k0', 'k0', 'k1', 'k1', 'k2'] : ['k0', 'k1', 'r1', 'r3', 'x0'];
  const bh = t.h / bands.length;
  for (let y = 0; y < t.h; y++) {
    const b = Math.min(bands.length - 1, Math.floor(y / bh));
    const next = Math.min(bands.length - 1, b + 1);
    const f = (y % bh) / bh;
    for (let x = 0; x < t.w; x++) {
      const dither = ((x & 1) + (y & 1) * 2 + 0.5) / 4; // ordered 2x2, allowed on skies
      t.data[y * t.w + x] = P(f > 0.5 && dither < (f - 0.5) * 2 ? bands[next] : bands[b]);
    }
  }
  // Ruined skyline along the bottom; wraps because we walk the full width.
  let x = 0;
  while (x < t.w) {
    const w = 8 + Math.floor(rand() * 28);
    const h = 14 + Math.floor(rand() * 46);
    t.rect(x, t.h - h, w, h, P('n0'));
    if (rand() < 0.5) t.rect(x + 2, t.h - h - 6, 2, 6, P('n0'));
    for (let i = 0; i < 3; i++) if (rand() < 0.35) t.set(x + 2 + rand() * (w - 4), t.h - h + 4 + rand() * (h - 8), P('x0'));
    x += w;
  }
  if (has(s, 'fire', 'burning')) for (let i = 0; i < 12; i++) t.circle(rand() * t.w, t.h - 8 - rand() * 30, 2 + rand() * 3, P(i % 2 ? 'x0' : 'x1'));
}

// ------------------------------------------------------------------ creatures
function humanoid(t, a, state, frame, n) {
  const id = a.id;
  const s = `${id} ${a.subject}`.toLowerCase();
  const W = t.w, Hc = t.h;
  const cx = W / 2;
  let H = Math.round(Hc * (has(s, 'very tall') ? 0.95 : 0.86));
  const raider = id.includes('raider');
  const skin = raider ? P('f1') : P('g2');
  const skinDark = raider ? P('f0') : P('g1');
  let shirt = P('n6'), pants = P('n2');
  if (has(s, 'hi-vis')) { shirt = P('r4'); pants = P('c2'); }
  if (has(s, 'scrubs')) { shirt = P('k3'); pants = P('k3'); }
  if (has(s, 'tracksuit')) { shirt = P('k1'); pants = P('k1'); }
  if (has(s, 'hazmat')) { shirt = P('r5'); pants = P('r5'); }
  if (has(s, 'riot')) { shirt = P('n1'); pants = P('n1'); }
  if (raider) { shirt = P('c1'); pants = P('r1'); }
  if (has(s, 'welding')) shirt = P('r2');

  // Death: squash toward the floor; the last frame lies flat.
  const dying = state === 'die' || state === 'burst';
  const k = dying ? frame / Math.max(1, n - 1) : 0;
  if (dying && frame === n - 1) {
    const by = Hc - 4;
    t.rect(cx - H * 0.4, by - 6, H * 0.8, 6, shirt);
    t.circle(cx + H * 0.42, by - 4, 4, skin);
    t.rect(cx - H * 0.5, by - 3, H * 0.25, 3, pants);
    for (let i = 0; i < 10; i++) t.set(cx - 10 + i * 2, by + 1, P(state === 'burst' ? 'x3' : 'b1'));
    outline(t);
    return;
  }
  H = Math.round(H * (1 - k * 0.6));
  const base = Hc - 1;
  const legH = H * 0.42, torsoH = H * 0.34, headR = Math.max(3, H * 0.1);
  const torsoW = H * (has(s, 'swollen', 'huge') ? 0.55 : has(s, 'emaciated', 'thin', 'gaunt') ? 0.24 : 0.32);
  const lean = dying ? frame * 3 : 0;
  const sway = state === 'idle' ? (frame % 2 ? 1 : -1) : 0;

  // legs
  const walking = ['walk', 'run'].includes(state);
  const lift = walking ? [0, 4, 0, -4][frame % 4] * (state === 'run' ? 1.5 : 1) : 0;
  const legW = Math.max(2, H * 0.1);
  t.rect(cx - torsoW / 2 + 1 + sway, base - legH + Math.max(0, lift), legW, legH - Math.max(0, lift), pants);
  t.rect(cx + torsoW / 2 - legW - 1 + sway, base - legH + Math.max(0, -lift), legW, legH - Math.max(0, -lift), pants);
  // torso
  const ty = base - legH - torsoH;
  t.rect(cx - torsoW / 2 + sway + lean, ty, torsoW, torsoH, shirt);
  if (has(s, 'tie')) t.rect(cx - 1 + sway, ty + 2, 2, torsoH - 4, P('b2'));
  if (has(s, 'pustule')) for (let i = 0; i < 6; i++) t.circle(cx - torsoW / 3 + (i % 3) * torsoW / 3, ty + 4 + Math.floor(i / 3) * 8, 2, P('x3'));
  if (has(s, 'acid')) t.circle(cx + sway, ty + 3, 3, P('x4'));
  // arms
  const armW = Math.max(2, H * 0.08), armL = H * 0.32;
  const attacking = ['atk', 'bite', 'slam', 'lash'].includes(state);
  const ranged = ['shoot', 'spit', 'throw', 'scream', 'fire', 'vomit', 'spawn'].includes(state);
  const raise = attacking ? [8, 2, -4][Math.min(2, frame)] : ranged ? 4 : has(s, 'reaching') ? 6 : 0;
  t.rect(cx - torsoW / 2 - armW + sway + lean, ty + 1 - raise, armW, armL, skin);
  t.rect(cx + torsoW / 2 + sway + lean, ty + 1 - raise, armW, armL, skin);
  // head
  const hy = ty - headR + 1;
  t.circle(cx + sway + lean, hy, headR, skin);
  if (raider) {
    t.rect(cx - headR + sway, hy - 1, headR * 2, headR, has(s, 'welding') ? P('n1') : P('n2'));
    t.circle(cx - headR / 2 + sway, hy, 1.2, P('k2')); t.circle(cx + headR / 2 + sway, hy, 1.2, P('k2'));
  } else {
    t.set(cx - headR / 3 + sway + lean, hy - 1, P('x3'));
    t.set(cx + headR / 3 + sway + lean, hy - 1, P('x3'));
    if (state === 'scream' || state === 'bite' || has(s, 'jaw')) t.rect(cx - 1 + sway, hy + 1, 3, 3, P('n0'));
  }
  if (has(s, 'hazmat')) t.rect(cx - headR + 1 + sway, hy - headR / 2, headR * 2 - 2, headR, P('k2'));
  if (has(s, 'shield')) t.rect(cx - torsoW / 2 - 4, ty - (state === 'block' ? 10 : 0), torsoW * 0.7, torsoH + legH * 0.6, P('n3'));
  if (has(s, 'rifle') && ranged) { t.rect(cx - 2, ty + 2, 4, 14, P('n1')); if (frame === 0) t.circle(cx, ty + 16, 3, P('x1')); }
  if (has(s, 'firebomb') && ranged) t.circle(cx + torsoW / 2 + 2, ty - raise, 3, P('x0'));
  if (state === 'spit' && frame === 1) t.circle(cx + sway, hy + headR + 2, 3, P('x3'));
  if (state === 'pain') { outline(t, P('n7')); return; }
  if (dying) for (let i = 0; i < frame * 6; i++) t.set(cx - 8 + (i * 7) % 16, base - (i * 5) % 20, P(state === 'burst' ? 'x3' : 'b2'));
  outline(t);
}

function dog(t, a, state, frame, n) {
  const W = t.w, base = t.h - 1, cx = W / 2;
  const fur = P('r1');
  if ((state === 'die') && frame === n - 1) { t.rect(cx - 14, base - 6, 28, 6, fur); outline(t); return; }
  const lift = ['run'].includes(state) ? [0, 3, 0, -3][frame % 4] : 0;
  t.rect(cx - 10, base - 20, 20, 12, fur); // body, seen head-on
  t.rect(cx - 9, base - 9 + Math.max(0, lift), 4, 9 - Math.max(0, lift), fur);
  t.rect(cx + 5, base - 9 + Math.max(0, -lift), 4, 9 - Math.max(0, -lift), fur);
  t.circle(cx, base - 24 + (state === 'bite' ? 4 : 0), 6, P('r2'));
  t.set(cx - 2, base - 26, P('x3')); t.set(cx + 2, base - 26, P('x3'));
  for (let i = 0; i < 3; i++) t.rect(cx - 6, base - 18 + i * 3, 12, 1, P('f2'));
  outline(t);
}

function crawler(t, a, state, frame, n) {
  const cx = t.w / 2, base = t.h - 1;
  if (state === 'die' && frame === n - 1) { t.rect(cx - 12, base - 5, 24, 5, P('n6')); outline(t); return; }
  const reach = (state === 'crawl' ? [0, 3, 0, -3][frame % 4] : 0);
  t.rect(cx - 9, base - 12, 18, 12, P('n6'));
  t.circle(cx, base - 16, 5, P('g2'));
  t.set(cx - 2, base - 17, P('x3')); t.set(cx + 2, base - 17, P('x3'));
  t.rect(cx - 16, base - 6 - reach, 7, 4, P('g2'));
  t.rect(cx + 9, base - 6 + reach, 7, 4, P('g2'));
  outline(t);
}

function blob(t, a, state, frame, n) {
  // Bosses and the tendril: big fleshy masses.
  const s = `${a.id} ${a.subject}`.toLowerCase();
  const rand = rng(hash(a.id) + frame);
  const cx = t.w / 2, base = t.h - 1;
  if (has(s, 'tendril')) {
    const h = state === 'rise' ? (t.h * (frame + 1)) / 3 : t.h - 4;
    const sway = state === 'sway' ? (frame ? 3 : -3) : state === 'lash' ? [0, 10, -10][frame] : 0;
    for (let y = 0; y < h; y++) t.circle(cx + (sway * y) / h, base - y, 6 - (5 * y) / h, P('f1'));
    t.circle(cx + sway, base - h, 5, P('g3'));
    outline(t);
    return;
  }
  const dead = state === 'die' && frame === n - 1;
  const scale = state === 'die' ? 1 - (frame / Math.max(1, n - 1)) * 0.7 : 1;
  const R = (t.w * 0.38) * scale;
  const body = has(s, 'heart') ? P('f1') : has(s, 'commander') ? P('c1') : P('g1');
  if (has(s, 'commander') && !dead) {
    humanoid(t, { ...a, subject: `${a.subject} huge` }, state === 'fire' ? 'shoot' : state, frame, n);
    t.rect(cx + t.w * 0.2, base - t.h * 0.55, 10, 22, P('n2'));
    if (state === 'fire') t.circle(cx + t.w * 0.2 + 5, base - t.h * 0.3, 5 + frame, P('x1'));
    return;
  }
  t.circle(cx, base - R, R, body);
  for (let i = 0; i < 14; i++) t.circle(cx - R + rand() * R * 2, base - R * 2 + rand() * R * 2, R * 0.18, has(s, 'heart') ? P('b1') : P('g2'));
  if (!dead) {
    for (let i = 0; i < (has(s, 'heart') ? 7 : 4); i++) t.circle(cx - R / 2 + (i % 4) * (R / 3), base - R * 1.4 + Math.floor(i / 4) * 8, 2.5, P('x3'));
    if (has(s, 'heart') && state !== 'core') for (let i = 0; i < 5; i++) t.rect(cx - R + i * (R / 2.5), base - R * 1.8, R / 3, R * 0.3, P('f3'));
    if (state === 'core') t.circle(cx, base - R, R * 0.35 + frame, P('x4'));
    if (state === 'vomit') t.rect(cx - 4, base - R, 8, R, P('x3'));
    if (state === 'slam') t.rect(cx - R - 6, base - 10 - frame * 6, 12, 10, P('g2'));
    if (state === 'lash') t.line(cx, base - R, cx + R * (frame - 1), base - R * 2, P('f1'));
    if (state === 'spawn') t.circle(cx + R * 0.8, base - 10, 6 + frame * 2, P('f2'));
  }
  if (state === 'pain') { outline(t, P('n7')); return; }
  outline(t);
}

function gib(t, frame, n) {
  const cx = t.w / 2, base = t.h - 1;
  const k = frame / Math.max(1, n - 1);
  if (frame < 2) {
    t.rect(cx - 6, base - 40 + frame * 6, 12, 40 - frame * 6, P('b2'));
    t.circle(cx, base - 44 + frame * 6, 5, P('g2'));
  }
  const rand = rng(77);
  for (let i = 0; i < 14; i++) {
    const ang = rand() * Math.PI;
    const r = 6 + k * 24 * rand();
    t.circle(cx + Math.cos(ang) * r * 1.4, base - 20 + Math.sin(-ang) * r * (1 - k) + k * 18, 2 + rand() * 2, i % 3 ? P('b2') : P('f3'));
  }
  outline(t);
}

// ------------------------------------------------------------------ weapons
function weapon(t, a, state, frame, n) {
  const id = a.id;
  const W = t.w, Hh = t.h;
  if (state === 'flash') {
    const cx = W / 2, cy = 30, r = 12 + frame * 4;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      t.line(cx, cy, cx + Math.cos(ang) * r * (i % 2 ? 0.6 : 1), cy + Math.sin(ang) * r * (i % 2 ? 0.6 : 1), P('x0'));
    }
    t.circle(cx, cy, r * 0.45, P('x1'));
    t.circle(cx, cy, r * 0.22, P('x2'));
    return;
  }
  // Offsets per state: recoil, reload dip, swing arcs.
  let dx = 0, dy = 0;
  if (state === 'fire') dy = frame === 0 ? -8 : -3;
  if (state === 'reload' || state === 'load') { dy = 20 + Math.sin((frame / Math.max(1, n - 1)) * Math.PI) * 24; dx = 18; }
  if (state === 'pump') dy = [4, 10, 4][frame] || 0;
  if (state === 'light') dx = -10;
  if (state === 'throw') { dy = [-20, -40, 40][frame] || 0; dx = [10, 30, 60][frame] || 0; }
  if (state === 'idle' && n > 1) dy = frame;

  const glove = P('n1'), tape = P('n5');
  const hand = (x, y) => { t.rect(x - 9, y, 18, 14, glove); t.rect(x - 9, y + 10, 18, 3, tape); };
  const cx = W / 2 + dx, by = Hh + dy;

  if (id.includes('axe')) {
    const pos = state === 'swing'
      ? [[150, 20, 120, 128], [110, 30, 80, 128], [60, 70, 140, 128], [130, 60, 150, 128]][frame]
      : [140, 34, 130, 128];
    const [hx, hy, ex, ey] = pos;
    for (let i = -2; i <= 2; i++) t.line(hx + i, hy, ex + i, ey, P('r2'));
    t.rect(hx - 14, hy - 10, 18, 16, P('n5')); t.rect(hx - 14, hy - 10, 18, 4, P('b2'));
    hand(ex - 4, ey - 30); hand(ex + 6, ey - 14);
    outline(t);
    return;
  }
  let body = P('n1'), barrel = P('n2'), len = 70, wid = 18;
  if (id.includes('pistol')) { len = 50; wid = 16; }
  if (id.includes('shotgun')) { body = P('r2'); barrel = P('n2'); len = 96; wid = 14; }
  if (id.includes('dbl')) { body = P('r2'); len = 80; wid = 22; }
  if (id.includes('rifle')) { len = 90; wid = 16; }
  if (id.includes('nailgun')) { body = P('r5'); barrel = P('n3'); len = 70; wid = 24; }
  if (id.includes('flamer')) { body = P('b2'); barrel = P('n3'); len = 80; wid = 12; }
  if (id.includes('pipebomb')) {
    t.rect(cx - 4, by - 70, 10, 30, P('n4'));
    t.rect(cx - 6, by - 72, 14, 4, P('n3'));
    if (state === 'light') for (let i = 0; i < 4; i++) t.set(cx + 4 + frame * 2 + i, by - 76 - i, P('x1'));
    hand(cx, by - 44);
    hand(cx - 50, by - 30);
    outline(t);
    return;
  }
  const top = by - len - 20;
  t.rect(cx - wid / 2, top, wid, len, barrel);
  if (id.includes('dbl')) t.rect(cx - 1, top, 2, len, P('n0'));
  t.rect(cx - wid / 2 - 4, top + len - 24, wid + 8, 44, body);
  if (id.includes('nailgun')) t.circle(cx + wid, top + len - 10, 12, P('n2'));
  if (id.includes('rifle')) t.rect(cx + wid / 2, top + len - 20, 8, 20, P('n2'));
  if (id.includes('flamer')) { t.circle(cx + 30, by - 30, 18, P('b1')); t.circle(cx, top - 2, 3, frame ? P('k3') : P('k2')); }
  if (id.includes('shotgun') && state === 'pump') t.rect(cx - wid / 2 - 3, top + 30 + frame * 4, wid + 6, 14, P('r3'));
  hand(cx, by - 34);
  if (len > 60) hand(cx - 4, top + 34);
  outline(t);
}

// ------------------------------------------------------------------ pickups, props, fx
function pickup(t, a) {
  const s = `${a.id} ${a.subject}`.toLowerCase();
  const W = t.w, base = t.h - 1, cx = W / 2;
  if (a.id.startsWith('wpk_')) {
    const c = has(s, 'axe') ? P('b2') : has(s, 'nail') ? P('r5') : has(s, 'flame') ? P('b2') : has(s, 'shotgun', 'barrel') ? P('r2') : P('n1');
    t.rect(6, base - 8, W - 12, 6, P('n2'));
    t.rect(W - 30, base - 10, 22, 10, c);
    if (has(s, 'axe')) t.rect(4, base - 14, 10, 14, P('n5'));
    if (has(s, 'crate')) { t.fill(TRANSPARENT); t.rect(14, base - 16, 36, 16, P('r3')); t.rect(18, base - 20, 6, 6, P('n4')); }
  } else {
    let c = P('n4'), w = 14, h = 12, accent = null;
    if (has(s, 'bandage')) { c = P('n7'); w = 10; h = 8; }
    else if (has(s, 'first-aid')) { c = P('g2'); accent = P('n7'); w = 16; }
    else if (has(s, 'trauma', 'rucksack')) { c = P('c1'); w = 18; h = 14; }
    else if (has(s, 'syringe')) { c = P('n6'); w = 4; h = 14; accent = P('x1'); }
    else if (has(s, 'vest')) { c = P('c1'); w = 18; h = 18; }
    else if (has(s, 'riot armour')) { c = P('n1'); w = 18; h = 18; }
    else if (has(s, 'shotgun shells', 'shells')) { c = P('b3'); w = 14; h = 8; accent = P('r5'); }
    else if (has(s, 'magazine')) { c = P('n1'); w = 6; h = 12; }
    else if (has(s, 'bullets', 'nails')) { c = has(s, 'nails') ? P('r5') : P('r3'); w = 14; h = 10; }
    else if (has(s, 'ammunition can')) { c = P('c1'); w = 16; h = 10; }
    else if (has(s, 'propane')) { c = P('b2'); w = 10; h = 16; }
    else if (has(s, 'keycard')) { c = P('n6'); w = 14; h = 9; accent = s.includes('blue') ? P('k3') : s.includes('yellow') ? P('x1') : P('b3'); }
    else if (has(s, 'gas mask')) { c = P('n1'); w = 14; h = 12; accent = P('k2'); }
    else if (has(s, 'serum')) { c = P('b3'); w = 6; h = 12; }
    else if (has(s, 'goggles')) { c = P('n2'); w = 16; h = 8; accent = P('x3'); }
    else if (has(s, 'map')) { c = P('f3'); w = 16; h = 6; }
    else if (has(s, 'cassette')) { c = P('n1'); w = 14; h = 9; accent = P('f3'); }
    else if (has(s, 'tin can')) { c = P('n5'); w = 9; h = 12; accent = P('b2'); }
    t.rect(cx - w / 2, base - h, w, h, c);
    if (accent) t.rect(cx - w / 2 + 1, base - h / 2 - 1, w - 2, 2, accent);
    if (has(s, 'first-aid')) { t.rect(cx - 1, base - h + 2, 2, h - 4, P('n7')); }
  }
  outline(t);
  t.set(W - 4, base - 12, P('x2'));
}

// Decals lie on floors and walls, so they're drawn flat: splats, holes, burns. Ragged
// edges (no outline) so they sit in the surface rather than on it.
function decal(t, a, s, rand) {
  const W = t.w, H = t.h, cx = W / 2, cy = H / 2;
  const blob = (x, y, r, c) => {
    // A lumpy disc: a few overlapping circles with a speckled rim.
    t.circle(x, y, r, c);
    for (let i = 0; i < 4; i++) t.circle(x + (rand() - 0.5) * r, y + (rand() - 0.5) * r, r * (0.4 + rand() * 0.4), c);
  };
  if (has(s, 'bullet')) {
    // Chipped ring, dark hole, a few cracks.
    t.circle(cx, cy, W * 0.36, P('n3'));
    for (let i = 0; i < 5; i++) {
      const ang = rand() * Math.PI * 2, l = W * (0.3 + rand() * 0.2);
      t.line(cx, cy, cx + Math.cos(ang) * l, cy + Math.sin(ang) * l, P('n2'));
    }
    t.circle(cx, cy, W * 0.22, P('n1'));
    t.circle(cx, cy, W * 0.12, P('n0'));
    return;
  }
  if (has(s, 'scorch', 'burn')) {
    // Soot that thins out from the middle, with spokes from the blast.
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / (W / 2);
        const r = rand();
        if (d < 0.35 + r * 0.1) t.set(x, y, P(r < 0.3 ? 'n1' : 'n0'));
        else if (d < 0.9 && r > (d - 0.35) / 0.55) t.set(x, y, P(r < 0.5 ? 'n1' : 'n2'));
      }
    }
    for (let i = 0; i < 10; i++) {
      const ang = rand() * Math.PI * 2, l = W * (0.35 + rand() * 0.12);
      t.line(cx, cy, cx + Math.cos(ang) * l, cy + Math.sin(ang) * l, P('n0'));
    }
    return;
  }
  if (has(s, 'water', 'puddle')) {
    blob(cx, cy, W * 0.3, P('k0'));
    blob(cx + W * 0.12, cy - H * 0.08, W * 0.18, P('k1'));
    for (let i = 0; i < 6; i++) t.set(Math.floor(cx - W * 0.1 + rand() * W * 0.2), Math.floor(cy - H * 0.12 + rand() * H * 0.1), P('k3'));
    return;
  }
  // Blood: an uneven pool, streaks flung outwards ending in drops; on a wall it runs down.
  const wall = a.tags?.surface === 'wall' || has(s, 'wall');
  const r = W * (wall ? 0.16 : 0.2);
  const by = wall ? H * 0.38 : cy;
  for (let i = 0; i < 9; i++) {
    const ang = rand() * Math.PI * 2, d = r * rand() * 0.7;
    t.circle(cx + Math.cos(ang) * d, by + Math.sin(ang) * d, r * (0.35 + rand() * 0.45), P(i < 6 ? 'b0' : 'b1'));
  }
  for (let i = 0; i < 9; i++) {
    const ang = rand() * Math.PI * 2, d = r * (1.2 + rand() * 1.1);
    const ex = cx + Math.cos(ang) * d, ey = by + Math.sin(ang) * d;
    t.line(cx + Math.cos(ang) * r * 0.5, by + Math.sin(ang) * r * 0.5, ex, ey, P('b0'));
    t.circle(ex, ey, 0.6 + rand() * W * 0.03, P('b1'));
  }
  for (let i = 0; i < 12; i++) {
    const ang = rand() * Math.PI * 2, d = r * (1 + rand() * 1.6);
    t.set(Math.floor(cx + Math.cos(ang) * d), Math.floor(by + Math.sin(ang) * d), P('b1'));
  }
  if (wall) {
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(cx - r * 0.7 + rand() * r * 1.4), len = H * (0.15 + rand() * 0.35);
      t.rect(x, Math.floor(by), 1, Math.floor(len), P('b0'));
      t.set(x, Math.floor(by + len), P('b1'));
    }
  }
}

function prop(t, a, frame) {
  const s = `${a.id} ${a.subject}`.toLowerCase();
  const W = t.w, Hh = t.h, base = Hh - 1, cx = W / 2;
  const rand = rng(hash(a.id));
  const flames = (x, y, r) => {
    for (let i = 0; i < 5; i++) t.circle(x - r + i * (r / 2) + ((i + frame) % 2), y - 4 - ((i * 3 + frame * 5) % 9), r * 0.5, P(i % 2 ? 'x0' : 'x1'));
    t.circle(x, y - 2, r * 0.4, P('x2'));
  };
  if (a.id.startsWith('dcl_')) return decal(t, a, s, rand);
  if (has(s, 'sedan', 'van')) {
    t.rect(6, base - 30, W - 12, 22, has(s, 'van') ? P('n5') : P('r1'));
    t.rect(16, base - 42, W - 32, 14, has(s, 'van') ? P('n5') : P('r0'));
    t.rect(22, base - 40, W - 44, 9, P('k0'));
    t.rect(10, base - 8, 16, 8, P('n0')); t.rect(W - 26, base - 8, 16, 8, P('n0'));
    noise(t, rand, [P('n0')], 0.0);
  } else if (has(s, 'barrel', 'oil drum', 'drum')) {
    const c = has(s, 'red fuel') ? P('b2') : has(s, 'green ooze') ? P('g1') : P('r2');
    t.rect(cx - 11, base - 30, 22, 30, c);
    t.rect(cx - 11, base - 22, 22, 2, P('n1')); t.rect(cx - 11, base - 10, 22, 2, P('n1'));
    if (has(s, 'warning')) t.rect(cx - 3, base - 18, 6, 6, P('r5'));
    if (has(s, 'ooze')) { t.rect(cx - 2, base - 30, 5, 30, P('x3')); t.circle(cx, base - 1, 6 + frame, P('x3')); }
    if (has(s, 'flames')) flames(cx, base - 30, 10);
  } else if (has(s, 'lamp')) {
    if (has(s, 'snapped')) { t.rect(cx - 2, base - 60, 4, 60, P('n3')); t.line(cx, base - 60, cx + 24, base - 70, P('n3')); }
    else { t.rect(cx - 2, base - 110, 4, 110, P('n3')); t.rect(cx - 2, base - 112, 14, 3, P('n3')); t.circle(cx + 12, base - 107, 4, P('x1')); }
  } else if (has(s, 'floodlight')) {
    t.line(cx, base - 50, cx - 14, base, P('n3')); t.line(cx, base - 50, cx + 14, base, P('n3'));
    t.rect(cx - 10, base - 66, 20, 16, P('n2')); t.rect(cx - 7, base - 63, 14, 10, P('x2'));
  } else if (has(s, 'tree')) {
    t.rect(cx - 3, base - 90, 6, 90, P('r1'));
    for (let i = 0; i < 8; i++) t.line(cx, base - 50 - i * 8, cx + (i % 2 ? -1 : 1) * (14 + rand() * 14), base - 70 - i * 8, P('r1'));
  } else if (has(s, 'campfire')) {
    for (let i = 0; i < 6; i++) t.circle(cx - 14 + i * 6, base - 3, 3, P('n4'));
    flames(cx, base - 4, 9);
  } else if (has(s, 'corpse', 'body bag', 'bodies')) {
    t.rect(cx - W * 0.35, base - 8, W * 0.7, 8, has(s, 'bag') ? P('n0') : has(s, 'tarp') ? P('c1') : P('n6'));
    if (!has(s, 'bag', 'tarp')) { t.circle(cx + W * 0.3, base - 4, 4, P('g2')); t.rect(cx - 10, base - 1, 20, 1, P('b1')); }
  } else if (has(s, 'pod', 'cocoon')) {
    const r = has(s, 'cocoon') ? 14 : 12 + frame;
    t.circle(cx, base - r - (has(s, 'cocoon') ? 30 : 0), r, has(s, 'cocoon') ? P('n6') : P('f1'));
    if (has(s, 'cocoon')) t.rect(cx - 10, base - 44, 20, 44, P('n6'));
    else t.circle(cx, base - r, r / 2, P('b1'));
  } else if (has(s, 'stalk')) {
    t.rect(cx - 3, base - 80, 6, 80, P('g2')); t.circle(cx, base - 84, 12, P('x4'));
  } else if (has(s, 'vending', 'payphone', 'iv stand', 'mailbox', 'hydrant', 'radio', 'generator')) {
    const tall = Hh > 64;
    const c = has(s, 'vending') ? P('b1') : has(s, 'mailbox') ? P('k2') : has(s, 'hydrant') ? P('b2') : has(s, 'radio') ? P('c1') : P('n3');
    if (has(s, 'iv stand')) { t.rect(cx - 1, base - 90, 2, 90, P('n5')); t.rect(cx - 6, base - 92, 12, 10, P('n6')); }
    else {
      const w = has(s, 'hydrant') ? 12 : 26, h = tall ? 80 : has(s, 'hydrant') ? 24 : 22;
      t.rect(cx - w / 2, base - h, w, h, c);
      if (has(s, 'vending')) { t.rect(cx - 9, base - h + 6, 14, 40, P('k1')); t.rect(cx + 7, base - h + 10, 4, 4, frame ? P('n2') : P('x2')); }
      if (has(s, 'radio')) t.circle(cx + 6, base - 12, 3, P('x3'));
    }
  } else if (has(s, 'rubble', 'concrete', 'barrier')) {
    for (let i = 0; i < 10; i++) t.rect(10 + rand() * (W - 30), base - 8 - rand() * 20, 10 + rand() * 12, 8 + rand() * 6, i % 2 ? P('c1') : P('c2'));
    if (has(s, 'rebar')) t.line(20, base - 30, 50, base - 10, P('r2'));
  } else if (has(s, 'razor wire')) {
    for (let i = 0; i < 6; i++) t.circle(16 + i * 18, base - 10, 10, i % 2 ? P('n4') : P('n5'));
    t.rect(0, base - 10, W, 1, TRANSPARENT);
  } else if (has(s, 'tent')) {
    for (let y = 0; y < 40; y++) t.rect(cx - y * 1.4, base - 40 + y, y * 2.8, 1, P('c1'));
  } else if (has(s, 'cone')) {
    for (let y = 0; y < 22; y++) t.rect(cx - y / 3, base - 22 + y, (y / 3) * 2 + 1, 1, y % 8 < 4 ? P('r4') : P('n7'));
  } else if (has(s, 'hedgehog')) {
    t.line(cx - 16, base, cx + 16, base - 30, P('n2')); t.line(cx + 16, base, cx - 16, base - 30, P('n2')); t.rect(cx - 2, base - 34, 4, 34, P('n2'));
  } else if (has(s, 'shopping cart', 'wheelchair')) {
    t.rect(cx - 16, base - 24, 32, 14, P('n5')); t.circle(cx - 12, base - 4, 4, P('n1')); t.circle(cx + 12, base - 4, 4, P('n1'));
  } else if (has(s, 'gurney', 'bench')) {
    t.rect(8, base - 20, W - 16, 6, has(s, 'bench') ? P('r2') : P('n6'));
    if (has(s, 'gurney')) t.rect(cx - 6, base - 22, 12, 4, P('b2'));
    t.rect(10, base - 14, 3, 14, P('n3')); t.rect(W - 13, base - 14, 3, 14, P('n3'));
  } else {
    // crates, dumpsters, trash, sandbags: a box with some texture
    const c = has(s, 'dumpster') ? P('g1') : has(s, 'trash') ? P('n0') : has(s, 'sandbag') ? P('c2') : P('r3');
    if (has(s, 'trash')) for (let i = 0; i < 6; i++) t.circle(cx - 14 + i * 6, base - 8 - (i % 2) * 6, 7, i % 2 ? P('n1') : P('n0'));
    else { t.rect(cx - 22, base - 30, 44, 30, c); t.rect(cx - 22, base - 30, 44, 3, P('n1')); t.line(cx - 22, base - 30, cx + 22, base, P('r1')); }
  }
  outline(t);
}

function fx(t, a, frame, n) {
  const s = `${a.id} ${a.subject}`.toLowerCase();
  const W = t.w, cx = W / 2, cy = t.h / 2;
  const k = (frame + 1) / Math.max(1, n);
  const rand = rng(hash(a.id) + frame * 31);
  if (has(s, 'gib', 'chunks')) {
    const c = [P('f3'), P('b2'), P('g2'), P('f2'), P('b1'), P('n7')][frame % 6];
    t.circle(cx, cy, W * 0.3, c); t.set(cx, cy - 2, P('b3'));
  } else if (has(s, 'explosion', 'fireball')) {
    t.circle(cx, cy, W * 0.45 * k, k > 0.7 ? P('n1') : P('x0'));
    t.circle(cx, cy, W * 0.32 * k, P('x0'));
    t.circle(cx, cy, W * 0.18 * k * (1.2 - k), P('x2'));
  } else if (has(s, 'flame', 'fire', 'burning')) {
    for (let i = 0; i < 6; i++) t.circle(cx - W * 0.3 + rand() * W * 0.6, cy + W * 0.1 - rand() * W * 0.4, W * 0.15, P(i % 2 ? 'x0' : 'x1'));
    t.circle(cx, cy + W * 0.15, W * 0.12, P('x2'));
  } else if (has(s, 'acid', 'spore')) {
    t.circle(cx, cy, Math.max(2, W * (has(s, 'splash') ? 0.4 * k : 0.25)), has(s, 'spore') ? P('x4') : P('x3'));
    if (has(s, 'splash')) for (let i = 0; i < 6; i++) t.set(rand() * W, rand() * t.h, P('x3'));
  } else if (has(s, 'gas', 'smoke', 'dust', 'dirt')) {
    const c = has(s, 'gas') ? P('g3') : has(s, 'dirt') ? P('r1') : has(s, 'dust') ? P('c3') : P('n4');
    for (let y = 0; y < t.h; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - cx, y - cy) / (W * 0.48 * (has(s, 'dust', 'dirt') ? 1 : k));
      if (d < 1 && (x + y + frame) % (d < 0.6 ? 1 : 2) === 0 && rand() > 0.3) t.set(x, y, c);
    }
  } else if (has(s, 'blood')) {
    for (let i = 0; i < 6 + frame * 3; i++) t.circle(cx + (rand() - 0.5) * W * k, cy + (rand() - 0.5) * W * k, 1 + rand() * 2, i % 2 ? P('b2') : P('b3'));
  } else if (has(s, 'shockwave', 'ring')) {
    const r = W * 0.45 * k;
    for (let i = 0; i < 64; i++) t.set(cx + Math.cos(i / 10) * r, cy + Math.sin(i / 10) * r, P('n6'));
  } else if (has(s, 'nail', 'tracer', 'streak')) {
    t.rect(2, cy - 1, W - 4, 2, has(s, 'tracer') ? P('x2') : P('n5'));
  } else if (has(s, 'casing')) {
    t.rect(cx - 2, cy - 4 + frame * 2, 4, 6, P('r5'));
  } else if (has(s, 'pipe bomb', 'bottle')) {
    t.rect(cx - 2, cy - 5, 5, 10, has(s, 'bottle') ? P('g2') : P('n4'));
    t.set(cx + 2, cy - 6 - frame, P('x1'));
  } else {
    // puff, spark
    t.circle(cx, cy, Math.max(1.5, W * 0.3 * k), has(s, 'spark') ? P('x2') : P('n5'));
    t.set(cx, cy, P('x2'));
  }
}

// ------------------------------------------------------------------ ui
function ui(t, a, state, frame, n) {
  const id = a.id;
  if (id === 'ui_statusbar') {
    t.fill(P('n2'));
    t.rect(0, 0, t.w, 1, P('n4')); t.rect(0, t.h - 1, t.w, 1, P('n0'));
    for (const [x, w] of [[4, 60], [70, 70], [176, 32], [246, 70], [322, 58]]) {
      t.rect(x, 4, w, 24, P('n0')); t.rect(x, 27, w, 1, P('n4'));
    }
    for (let x = 2; x < t.w; x += 24) { t.set(x, 2, P('n5')); t.set(x, t.h - 3, P('n5')); }
  } else if (id.startsWith('ui_face')) {
    const dead = id === 'ui_face_special' && frame === 2;
    const mask = id === 'ui_face_special' && frame === 3;
    t.fill(P('n0'));
    t.rect(6, 26, 20, 6, P('b3')); // bandana
    t.circle(16, 15, 10, dead ? P('f0') : P('f2'));
    t.rect(6, 4, 20, 3, P('f1'));
    const look = id.endsWith('_l') ? -2 : id.endsWith('_r') ? 2 : 0;
    if (dead) { t.line(9, 11, 13, 15, P('n0')); t.line(13, 11, 9, 15, P('n0')); t.line(19, 11, 23, 15, P('n0')); t.line(23, 11, 19, 15, P('n0')); }
    else { t.rect(10 + look, 12, 3, 2, P('n0')); t.rect(19 + look, 12, 3, 2, P('n0')); }
    t.line(21, 17, 24, 21, P('b1')); // scar
    if (id === 'ui_face_special' && frame === 0) t.rect(13, 20, 6, 4, P('n0'));
    else if (id === 'ui_face_special' && frame === 1) t.rect(11, 20, 10, 2, P('n7'));
    else t.rect(12, 21, 8, 1, P('f0'));
    if (mask) { t.rect(6, 8, 20, 18, P('n1')); t.circle(11, 13, 3, P('k2')); t.circle(21, 13, 3, P('k2')); t.circle(16, 22, 3, P('n3')); }
    if (id.startsWith('ui_face_hp')) for (let i = 0; i < frame * 5; i++) t.set(8 + ((i * 7) % 16), 8 + ((i * 11) % 16), P(i % 2 ? 'b2' : 'b1'));
  } else if (id === 'ui_key_icons') {
    t.rect(0, 1, 8, 6, [P('b3'), P('k3'), P('x1')][frame % 3]); t.rect(1, 2, 2, 2, P('n7'));
  } else if (id === 'ui_crosshair') {
    const c = P('n7');
    if (frame === 0) t.rect(7, 7, 2, 2, c);
    if (frame === 1) { t.rect(7, 3, 2, 4, c); t.rect(7, 9, 2, 4, c); t.rect(3, 7, 4, 2, c); t.rect(9, 7, 4, 2, c); }
    if (frame === 2) { t.rect(3, 3, 3, 1, c); t.rect(3, 3, 1, 10, c); t.rect(3, 12, 3, 1, c); t.rect(10, 3, 3, 1, c); t.rect(12, 3, 1, 10, c); t.rect(10, 12, 3, 1, c); }
  } else if (id === 'ui_logo') {
    t.text('WALLROT', 6, 10, P('g3'), 6);
    for (let i = 0; i < 20; i++) t.rect(10 + i * 12, 40, 2, 4 + (i % 4) * 3, P('g2'));
  } else if (id === 'ui_logo_mark' || id === 'ui_logo_mark_small' || id === 'ui_logo_mono') {
    if (id === 'ui_logo_mono') {
      t.text('WALLROT', 6, 10, P('n7'), 6);
      for (let x = 2; x < 254; x += 4) t.rect(x, 34, 2, 2, P('n7'));
    } else {
      // The W as a slab: concrete above the hazard line, rotting below it. Drawn on a 16-unit grid.
      const u = t.w / 16, R = (x, y, w, h, c) => t.rect(x * u, y * u, w * u, h * u, P(c));
      R(2, 1, 3, 6, 'n6'); R(11, 1, 3, 6, 'n6'); R(7, 3, 2, 4, 'n6');
      R(2, 1, 3, 1, 'n7'); R(11, 1, 3, 1, 'n7'); R(7, 3, 2, 1, 'n7');
      R(2, 9, 3, 4, 'g3'); R(11, 9, 3, 4, 'g3'); R(7, 9, 2, 4, 'g3'); R(2, 11, 12, 2, 'g3');
      R(1, 7, 14, 2, 'x1');
      for (let x = 2; x < 15; x += 3) R(x, 7, 1, 2, 'n1');
    }
  } else if (id === 'ui_font_big' || id === 'ui_font_small') {
    const big = id === 'ui_font_big';
    t.text(big ? '0123456789%' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 0, 0, P('n7'), big ? 3 : 1);
  } else if (id === 'ui_menu_cursor') {
    // Three amber lobes round a dark hub; frame 2 is turned 60°, so the two spin.
    for (let i = 0; i < 3; i++) {
      const ang = (i * 2 * Math.PI) / 3 + (frame ? Math.PI / 3 : 0) - Math.PI / 2;
      t.circle(8 + Math.cos(ang) * 3.6, 8 + Math.sin(ang) * 3.6, 3.6, P('n0'));
    }
    for (let i = 0; i < 3; i++) {
      const ang = (i * 2 * Math.PI) / 3 + (frame ? Math.PI / 3 : 0) - Math.PI / 2;
      t.circle(8 + Math.cos(ang) * 3.6, 8 + Math.sin(ang) * 3.6, 2.6, P('x1'));
    }
    t.circle(8, 8, 2, P('n0'));
    t.set(8, 8, P('x1'));
  } else if (id === 'ui_panel' || id === 'ui_button' || id === 'ui_slider') {
    // Nine-slice plates: a bevelled border of the stated width round a flat face.
    const b = id === 'ui_panel' ? 8 : id === 'ui_button' ? 4 : 3;
    const on = id === 'ui_button' && frame > 0;
    const face = id === 'ui_slider' ? P('n0') : !on ? P('n1') : frame === 1 ? P('x1') : P('r0');
    const [hi, mid, lo] = on ? [P('x2'), P('x1'), P('x0')] : [P('n4'), P('n3'), P('n2')];
    t.fill(mid);
    t.rect(0, 0, t.w, 1, hi); t.rect(0, 0, 1, t.h, hi);
    t.rect(0, t.h - 1, t.w, 1, lo); t.rect(t.w - 1, 0, 1, t.h, lo);
    t.rect(b - 1, b - 1, t.w - 2 * b + 2, t.h - 2 * b + 2, id === 'ui_slider' ? P('n2') : P('n0')); // the recess
    t.rect(b, b, t.w - 2 * b, t.h - 2 * b, face);
    if (frame === 1 && id === 'ui_button') t.rect(b, b, t.w - 2 * b, 1, P('x2'));
    if (id === 'ui_panel') {
      for (const [x, y] of [[3, 3], [t.w - 5, 3], [3, t.h - 5], [t.w - 5, t.h - 5]]) {
        t.rect(x, y, 2, 2, P('n5')); t.set(x + 1, y + 1, P('n2'));
      }
      for (const [x, y] of [[1, 6], [2, 7], [t.w - 3, t.h - 8], [6, t.h - 2], [t.w - 8, 1]]) t.set(x, y, P('r2'));
      t.set(2, 6, P('r1')); t.set(t.w - 2, t.h - 7, P('r1'));
    }
  } else if (id === 'ui_slider_knob') {
    t.rect(0, 0, 8, 12, P('n0'));
    t.rect(1, 1, 6, 10, P('n4')); t.rect(1, 1, 6, 1, P('n5')); t.rect(1, 1, 1, 10, P('n5')); t.rect(1, 10, 6, 1, P('n2'));
    for (const y of [4, 6, 8]) t.rect(2, y - 1, 4, 1, P('x1'));
  } else if (id === 'ui_checkbox') {
    t.fill(P('n3'));
    t.rect(0, 0, 12, 1, P('n4')); t.rect(0, 0, 1, 12, P('n4')); t.rect(0, 11, 12, 1, P('n2')); t.rect(11, 0, 1, 12, P('n2'));
    t.rect(2, 2, 8, 8, P('n0'));
    if (frame) { t.rect(3, 3, 6, 6, P('x0')); t.rect(4, 4, 4, 4, P('x1')); t.rect(4, 4, 2, 1, P('x2')); }
    else t.rect(3, 3, 6, 6, P('n1'));
  } else if (id === 'ui_icons_touch') {
    // Fire, use, reload, next weapon, map, pause: light shapes with a dark rim, drawn
    // dark one pixel off in each direction first.
    const icon = (dx, dy, c, inner) => {
      const R = (x, y, w, h, k = c) => t.rect(x + dx, y + dy, w, h, k);
      const L = (x0, y0, x1, y1, k = c) => t.line(x0 + dx, y0 + dy, x1 + dx, y1 + dy, k);
      const C = (x, y, r, k = c) => t.circle(x + dx, y + dy, r, k);
      switch (frame % 6) {
        case 0: for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4; L(12, 12, 12 + Math.round(Math.cos(ang) * 9), 12 + Math.round(Math.sin(ang) * 9)); } C(12, 12, 4); break;
        case 1: R(7, 11, 10, 8); for (let i = 0; i < 4; i++) R(7 + i * 3, 4 + (i === 0 || i === 3 ? 2 : 0), 2, 8); R(17, 12, 2, 4); break;
        case 2: R(9, 4, 7, 16); R(10, 8, 5, 1, inner); R(10, 12, 5, 1, inner); R(10, 16, 5, 1, inner); break;
        case 3: R(4, 13, 13, 4); R(5, 16, 4, 4); for (let k = 0; k <= 8; k++) { const ang = Math.PI * (k / 8); R(Math.round(13 - Math.cos(ang) * 6), Math.round(9 - Math.sin(ang) * 4), 1, 1); } R(18, 7, 2, 4); break;
        case 4: R(4, 6, 16, 13); L(9, 6, 9, 18, inner); L(14, 6, 14, 18, inner); L(5, 13, 19, 10, P('b2')); break;
        default: R(7, 5, 4, 14); R(13, 5, 4, 14);
      }
    };
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) icon(dx, dy, P('n0'), P('n0'));
    icon(0, 0, P('n6'), P('n3'));
  } else if (id === 'ui_intermission_bg') {
    const rand = rng(hash(id));
    // A stained paper map: blocks, streets, the river and a red route.
    t.fill(P('c3'));
    for (let i = 0; i < 2600; i++) t.set(Math.floor(rand() * t.w), Math.floor(rand() * t.h), P(rand() < 0.5 ? 'c2' : 'f3'));
    for (let i = 0; i < 7; i++) t.circle(rand() * t.w, rand() * t.h, 8 + rand() * 22, P('c2'));
    for (let x = 18; x < t.w; x += 34 + Math.floor(rand() * 10)) t.rect(x, 0, 2, t.h, P('c1'));
    for (let y = 14; y < t.h; y += 26 + Math.floor(rand() * 10)) t.rect(0, y, t.w, 2, P('c1'));
    for (let x = 0; x < t.w; x++) t.rect(x, Math.round(150 + Math.sin(x / 40) * 12), 1, 8, P('k2'));
    let rx = 20, ry = 190;
    for (let i = 0; i < 16; i++) { const nx = rx + 20 + rand() * 6, ny = ry - 8 - rand() * 6; t.line(rx, ry, nx, ny, P('b2')); t.line(rx, ry + 1, nx, ny + 1, P('b2')); rx = nx; ry = ny; }
    t.circle(rx, ry, 4, P('b3'));
  } else if (id === 'ui_overlay_gasmask') {
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
      const dl = Math.hypot((x - 130) / 110, (y - 100) / 95), dr = Math.hypot((x - 254) / 110, (y - 100) / 95);
      if (dl > 1 && dr > 1) t.data[y * t.w + x] = (x + y) % 2 ? P('n0') : P('n1');
    }
  } else if (id.endsWith('_bg')) {
    sky(t, { id, subject: 'burning dusk' });
    t.rect(0, t.h - 40, t.w, 40, P('n0'));
    if (id.includes('title')) { t.text('WALLROT', t.w / 2 - 82, 40, P('g3'), 6); t.rect(t.w / 2 - 2, t.h - 70, 4, 30, P('n0')); }
  } else {
    t.fill(P('n2'));
  }
}

function editorIcon(t, state) {
  const colors = { player_start: 'x3', spawner: 'b3', item_spawn: 'r5', trigger: 'k3', script: 'g3', light: 'x1', sound: 'n6', secret: 'r4', exit: 'g4', waypoint: 'n5' };
  t.rect(1, 1, 14, 14, P(colors[state] || 'n5'));
  t.rect(3, 3, 10, 10, P('n0'));
  t.text((state || '?').slice(0, 1), 7, 6, P(colors[state] || 'n5'));
}

// ------------------------------------------------------------------ entry point
/**
 * Draw the placeholder for one frame.
 * @param {object} asset manifest asset ({id, canvas, subject, category, ...})
 * @param {string|null} state animation state, or null
 * @param {number} frame 0-based frame index inside the state
 * @param {number} n number of frames in the state
 */
export function makePlaceholder(asset, state, frame, n) {
  const [w, h] = asset.canvas;
  const t = new Texture(w, h);
  t.placeholder = true;
  const id = asset.id;
  if (id.startsWith('tex_') || id.startsWith('int_')) wall(t, asset, frame, n);
  else if (id.startsWith('flr_') || id.startsWith('cel_')) flat(t, asset, frame);
  else if (id.startsWith('sky_')) sky(t, asset);
  else if (id === 'enm_gib') gib(t, frame, n);
  else if (id === 'enm_dog') dog(t, asset, state, frame, n);
  else if (id === 'enm_crawler') crawler(t, asset, state, frame, n);
  else if (id.startsWith('bos_')) blob(t, asset, state, frame, n);
  else if (id.startsWith('enm_')) humanoid(t, asset, state, frame, n);
  else if (id.startsWith('wpn_')) weapon(t, asset, state, frame, n);
  else if (id.startsWith('pkp_') || id.startsWith('wpk_')) pickup(t, asset);
  else if (id.startsWith('prp_') || id.startsWith('dcl_')) prop(t, asset, frame);
  else if (id.startsWith('fx_')) fx(t, asset, frame, n);
  else if (id.startsWith('ui_')) ui(t, asset, state, frame, n);
  else if (id.startsWith('ed_')) editorIcon(t, state);
  else t.fill(P('b3'));
  return t.finalize();
}
