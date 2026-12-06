#!/usr/bin/env node
// Cuts the short videos from the captured clips: `npm run promo:video` (or `-- reel_trailer`).
//
// Reads the cut in tools/capture/reels.js and the clips from `npm run capture`
// (promo/video/clips/), and writes, with ffmpeg:
//   promo/video/<reel>.mp4      1080 × 1920, 30 fps: Reels, Shorts, TikTok, Stories
//   promo/video/trailer_16x9.mp4  1920 × 1080 for YouTube and the press page (reels marked `wide`)
//
// Vertical layout: captions in the band under the top safe zone, the middle 1080 × 1080 of the
// game's 1920 × 1080 frame pixel for pixel (no rescaling, so the pixels stay crisp), and the logo
// below. Captions are the game's own 8 × 8 font (assets/ui/ui_font_small.png) at a whole-number
// scale. Sound is normalised to -14 LUFS, what Reels, Shorts and YouTube play at.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { REELS } from './capture/reels.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'promo/video');
const WORK = join(OUT, '.work');
const CLIPS = join(OUT, 'clips');
const FPS = 30;
const NIGHT = '0x0B0A0C';
const SODIUM = [0xFF, 0xD2, 0x5A], BONE = [0xF2, 0xEC, 0xE0], NIGHT_RGB = [0x0B, 0x0A, 0x0C];
const FORMATS = {
  vertical: { w: 1080, h: 1920, band: [250, 490], game: 500 },
  wide: { w: 1920, h: 1080 },
};

const want = process.argv.slice(2);
const reels = Object.entries(REELS).filter(([id]) => !want.length || want.includes(id));
if (!reels.length) { console.error(`No reel ${want.join(', ')}. Reels: ${Object.keys(REELS).join(', ')}`); process.exit(1); }
mkdirSync(WORK, { recursive: true });

// ---------------------------------------------------------------- lettering in the game's font
const font = PNG.sync.read(readFileSync(join(ROOT, 'assets/ui/ui_font_small.png')));
const glyphInk = (ch, x, y) => {
  const i = ch.charCodeAt(0) - 32;
  if (i < 0 || i >= 96) return false;
  const px = (i % 16) * 8 + x, py = Math.floor(i / 16) * 8 + y;
  return font.data[(py * font.width + px) * 4 + 3] > 127;
};

/**
 * Text as a transparent PNG: lines split on |, centred, at `scale` game pixels, in `rgb`,
 * with a one-pixel Night shadow; `box` puts a translucent Night box behind it.
 */
function letter(text, { scale = 5, rgb = SODIUM, box = false } = {}) {
  const lines = text.toUpperCase().split('|');
  const cols = Math.max(...lines.map((l) => l.length));
  const pad = box ? 3 : 1;
  const W = (cols * 8 + pad * 2) * scale, H = (lines.length * 10 - 2 + pad * 2) * scale;
  const png = new PNG({ width: W, height: H });
  const put = (gx, gy, [r, g, b], a) => {
    for (let y = 0; y < scale; y++) for (let x = 0; x < scale; x++) {
      const o = (((gy * scale + y) * W) + gx * scale + x) * 4;
      png.data[o] = r; png.data[o + 1] = g; png.data[o + 2] = b; png.data[o + 3] = a;
    }
  };
  if (box) for (let gy = 0; gy < H / scale; gy++) for (let gx = 0; gx < W / scale; gx++) put(gx, gy, NIGHT_RGB, 190);
  lines.forEach((line, li) => {
    const x0 = pad + Math.round(((cols - line.length) * 8) / 2), y0 = pad + li * 10;
    for (const pass of [1, 0]) { // shadow first, then the letters
      [...line].forEach((ch, ci) => {
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          if (glyphInk(ch, x, y)) put(x0 + ci * 8 + x + pass, y0 + y + pass, pass ? NIGHT_RGB : rgb, 255);
        }
      });
    }
  });
  return png;
}

let n = 0;
function letterFile(text, opts) {
  const file = join(WORK, `t${n++}.png`);
  const png = letter(text, opts);
  writeFileSync(file, PNG.sync.write(png));
  return { file, w: png.width, h: png.height };
}

// ---------------------------------------------------------------- segments
const run = (args) => new Promise((resolve, reject) => {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('close', (code) => (code ? reject(new Error(`ffmpeg exited with ${code}`)) : resolve()));
});

const ENCODE = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(FPS),
  '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2'];

/** One segment, rendered in one format, to an mp4 that the concat step joins. */
async function segment(seg, fmt, file, bed) {
  const F = FORMATS[fmt];
  const T = seg.seconds;
  const inputs = [], filters = [];
  let v; // the label of the picture so far
  let a = null; // the label of the sound, or null for the music bed

  // The picture, as F.w × F.h
  if (seg.clip) {
    inputs.push('-ss', String(seg.from || 0), '-t', String(T), '-i', join(CLIPS, `${seg.clip}.mp4`));
    if (fmt === 'vertical') filters.push(`[0:v]crop=1080:1080:420:0,pad=${F.w}:${F.h}:0:${F.game}:color=${NIGHT},setsar=1[v0]`);
    else filters.push('[0:v]setsar=1[v0]');
    v = 'v0';
    a = '0:a';
  } else if (seg.still) {
    // A real screenshot, pushed in by 4% over the segment.
    inputs.push('-loop', '1', '-t', String(T), '-i', join(ROOT, `promo/screenshots/${seg.still}.png`));
    const frames = Math.round(T * FPS);
    const push = `scale=3840:2160:flags=neighbor,zoompan=z='1+0.04*on/${frames}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1920x1080:fps=${FPS}`;
    if (fmt === 'vertical') filters.push(`[0:v]${push},crop=1080:1080:420:0,pad=${F.w}:${F.h}:0:${F.game}:color=${NIGHT},setsar=1[v0]`);
    else filters.push(`[0:v]${push},setsar=1[v0]`);
    v = 'v0';
  } else if (seg.slide) {
    // A lettered comic slide (1080 × 1440), centred, slowly pushed in.
    inputs.push('-loop', '1', '-t', String(T), '-i', join(ROOT, seg.slide));
    const frames = Math.round(T * FPS);
    const fit = fmt === 'vertical' ? '1080:1440' : '810:1080';
    filters.push(`[0:v]scale=${fit},scale=iw*2:ih*2,zoompan=z='1+0.03*on/${frames}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=${fmt === 'vertical' ? '1080x1440' : '810x1080'}:fps=${FPS},pad=${F.w}:${F.h}:(ow-iw)/2:(oh-ih)/2:color=${NIGHT},setsar=1[v0]`);
    v = 'v0';
  } else if (seg.card) {
    inputs.push('-f', 'lavfi', '-t', String(T), '-i', `color=c=${NIGHT}:s=${F.w}x${F.h}:r=${FPS}`);
    filters.push('[0:v]setsar=1[v0]');
    v = 'v0';
  }

  // The logo: big on the end card, small under the game in the vertical format.
  const logo = join(ROOT, 'assets/ui/ui_logo.png');
  if (seg.card || (fmt === 'vertical' && !seg.slide)) { // comic slides carry their own branding
    const k = seg.card ? 4 : 2;
    const y = seg.card ? (fmt === 'vertical' ? 640 : 300) : 1620;
    inputs.push('-i', logo);
    const li = inputs.filter((x) => x === '-i').length - 1;
    filters.push(`[${li}:v]scale=iw*${k}:ih*${k}:flags=neighbor[logo]`, `[${v}][logo]overlay=(W-w)/2:${y}[v1]`);
    v = 'v1';
  }

  // Captions
  const caps = (seg.captions || []).map((c) => (Array.isArray(c) ? c : [c, 0, T]));
  if (seg.sub) caps.push([seg.sub, 0, T, { scale: fmt === 'vertical' ? 3 : 4, rgb: BONE }]);
  caps.forEach(([text, from, to, opts = {}], i) => {
    const sub = Boolean(opts.rgb);
    // ×6 on a phone, ×5 on a 1080p screen: always a whole number of game pixels.
    const t = letterFile(text, { box: fmt === 'wide' && !seg.card, scale: fmt === 'vertical' ? 6 : 5, ...opts });
    inputs.push('-i', t.file);
    const li = inputs.filter((x) => x === '-i').length - 1;
    let y;
    if (seg.card) y = fmt === 'vertical' ? (sub ? 1210 : 960) : (sub ? 800 : 600);
    else if (fmt === 'vertical') y = Math.round((F.band[0] + F.band[1]) / 2 - t.h / 2);
    else y = 100; // near the top, clear of the status bar and boss bars
    const enable = from > 0 || to < T ? `:enable='between(t,${from},${to})'` : '';
    filters.push(`[${v}][${li}:v]overlay=(W-w)/2:${y}${enable}[c${i}]`);
    v = `c${i}`;
  });

  // Sound: the clip's own, or the music bed for stills, cards and slides; short fades at the cuts.
  if (!a) {
    inputs.push('-ss', String(bed.at), '-t', String(T), '-i', bed.file);
    bed.at += T;
    a = `${inputs.filter((x) => x === '-i').length - 1}:a`;
  }
  filters.push(`[${a}]apad,atrim=0:${T},afade=t=in:d=0.04,afade=t=out:st=${Math.max(0, T - 0.06)}:d=0.06[aout]`);

  await run([...inputs, '-filter_complex', filters.join(';'), '-map', `[${v}]`, '-map', '[aout]', '-t', String(T), ...ENCODE, file]);
}

for (const [id, reel] of reels) {
  const formats = reel.wide ? ['vertical', 'wide'] : ['vertical'];
  for (const fmt of formats) {
    const bed = { file: join(CLIPS, `${reel.music || 'm_title'}.wav`), at: 0 };
    if (!existsSync(bed.file)) throw new Error(`Missing ${bed.file}: run npm run capture -- ${reel.music || 'm_title'}`);
    const parts = [];
    for (const [i, seg] of reel.segments.entries()) {
      if (seg.clip && !existsSync(join(CLIPS, `${seg.clip}.mp4`))) throw new Error(`${id}: missing clip ${seg.clip}; run npm run capture -- ${seg.clip}`);
      const file = join(WORK, `${id}_${fmt}_${i}.mp4`);
      await segment(seg, fmt, file, bed);
      parts.push(file);
    }
    const list = join(WORK, `${id}_${fmt}.txt`);
    writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
    const out = fmt === 'wide' ? join(OUT, 'trailer_16x9.mp4') : join(OUT, `${id}.mp4`);
    const joined = join(WORK, `${id}_${fmt}_joined.mp4`);
    await run(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined]);
    const total = reel.segments.reduce((s, x) => s + x.seconds, 0);
    const LOUD = 'loudnorm=I=-14:TP=-1.5:LRA=11';
    if (reel.music) {
      // One continuous music track under the whole reel, fading out at the end.
      await run(['-i', joined, '-i', bed.file, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
        '-af', `atrim=0:${total},afade=t=in:d=0.5,afade=t=out:st=${total - 1.5}:d=1.5,${LOUD}`, '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-t', String(total), '-movflags', '+faststart', out]);
    } else {
      await run(['-i', joined, '-c:v', 'copy', '-af', LOUD, '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', out]);
    }
    // A poster frame for the press page: the frame a third of the way in.
    await run(['-ss', String(reel.poster ?? total / 3), '-i', out, '-frames:v', '1', '-vf', `scale=${fmt === 'wide' ? '960:540' : '540:960'}:flags=area`, '-q:v', '4', out.replace('.mp4', '.jpg')]);
    console.log(`${out.replace(ROOT, '')}`);
  }
}
rmSync(WORK, { recursive: true, force: true });
