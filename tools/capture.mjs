#!/usr/bin/env node
// Records screenshots and gameplay clips from the real game, for the press kit.
//
//   npm run capture                      every screenshot and clip
//   npm run capture -- s01_main_street   just these (ids from tools/capture/shots.js)
//   npm run capture -- --stills          only screenshots;  --clips  only clips
//   npm run capture -- --list            list the jobs
//
// It serves the repo, opens the game in Chrome at 1920 × 1080 with ?capture=1, and runs each
// job's script (tools/capture/shots.js) through the director (tools/capture/director.js),
// which steps the game one frame at a time. Screenshots go to promo/screenshots/<id>.png.
// Clips go to promo/video/clips/<id>.mp4 (30 fps, the game's own sound rendered alongside),
// ready for `npm run promo:video`. Needs Chrome (set CHROME to its path if it isn't found)
// and ffmpeg.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { SHOTS } from './capture/shots.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.CAPTURE_PORT) || 8197;
const BASE = 'video=clean&art=high&scale=4&capture=1';
const args = process.argv.slice(2);

if (args.includes('--list')) {
  for (const [id, s] of Object.entries(SHOTS)) console.log(`${id.padEnd(22)} ${s.kind.padEnd(6)} ${s.title}`);
  process.exit(0);
}
let ids = args.filter((a) => !a.startsWith('--'));
if (!ids.length) ids = Object.keys(SHOTS).filter((id) => (args.includes('--stills') ? SHOTS[id].kind !== 'clip' : args.includes('--clips') ? SHOTS[id].kind === 'clip' : true));
for (const id of ids) if (!SHOTS[id]) { console.error(`No capture job "${id}". npm run capture -- --list`); process.exit(1); }

const chromePath = () => {
  if (process.env.CHROME) return process.env.CHROME;
  return ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find((p) => existsSync(p));
};

const server = spawn(process.execPath, [join(ROOT, 'tools/serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 400));
const browser = await chromium.launch({
  executablePath: chromePath(), headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
});

let failed = 0;
try {
  for (const id of ids) {
    const t0 = Date.now();
    try {
      await captureOne(id);
      console.log(`${id}: done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    } catch (err) {
      failed++;
      console.error(`${id}: ${err.message}`);
    }
  }
} finally {
  await browser.close();
  server.kill();
}
// Small JPEGs of every screenshot, for the press page to load quickly (the PNGs are the downloads).
const thumbs = join(ROOT, 'promo/screenshots/thumbs');
mkdirSync(thumbs, { recursive: true });
for (const f of readdirSync(join(ROOT, 'promo/screenshots')).filter((f) => f.endsWith('.png'))) {
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(ROOT, 'promo/screenshots', f), '-vf', 'scale=640:360:flags=area', '-q:v', '4', join(thumbs, f.replace('.png', '.jpg'))]);
}
process.exit(failed ? 1 : 0);

async function captureOne(id) {
  const job = SHOTS[id];
  // Always a 1920 × 1080 picture; a job can ask for a smaller page at 2× so menus come out larger.
  const [vw, vh, scale] = job.viewport || [1920, 1080, 1];
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let ffmpeg = null, frames = 0;
  const done = [];
  // The same randomness every run, so a capture can be redone and gives the same moment.
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261));
  await page.exposeFunction('__still', (name, url) => {
    mkdirSync(join(ROOT, 'promo/screenshots'), { recursive: true });
    writeFileSync(join(ROOT, `promo/screenshots/${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
  });
  await page.exposeFunction('__page', async (name) => {
    mkdirSync(join(ROOT, 'promo/screenshots'), { recursive: true });
    await page.screenshot({ path: join(ROOT, `promo/screenshots/${name}.png`) });
  });
  await page.exposeFunction('__frame', (url) => {
    if (!ffmpeg) {
      mkdirSync(join(ROOT, 'promo/video/clips'), { recursive: true });
      ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'png', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', join(ROOT, `promo/video/clips/${id}.video.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
      done.push(new Promise((r) => ffmpeg.on('close', r)));
    }
    frames++;
    const buf = Buffer.from(url.split(',')[1], 'base64');
    return new Promise((r) => (ffmpeg.stdin.write(buf) ? r() : ffmpeg.stdin.once('drain', r)));
  });
  if (job.kind === 'page') {
    await page.goto(`http://localhost:${PORT}/${job.url}`);
    await page.waitForTimeout(job.wait ?? 2500);
    mkdirSync(join(ROOT, 'promo/screenshots'), { recursive: true });
    await page.screenshot({ path: join(ROOT, `promo/screenshots/${id}.png`) });
    await ctx.close();
    return;
  }
  await page.goto(`http://localhost:${PORT}/?${BASE}${job.query ? `&${job.query}` : ''}`);
  await page.waitForFunction(() => window.wallrot && window.wallrot.capture, null, { timeout: 60000 });
  const wav = await page.evaluate(async (id) => {
    const [{ Director }, { SHOTS }] = await Promise.all([import('/tools/capture/director.js'), import('/tools/capture/shots.js')]);
    const job = SHOTS[id];
    const d = new Director(window.wallrot, { frame: (u) => window.__frame(u), still: (n, u) => window.__still(n, u), page: (n) => window.__page(n) });
    const audible = job.kind === 'clip' || job.kind === 'audio';
    if (audible) d.sound(job.seconds + 4);
    await job.run(d);
    return audible ? d.soundtrack(job.kind === 'audio' ? 0 : undefined) : null;
  }, id);
  if (errors.length) console.warn(`${id}: page errors:\n  ${errors.join('\n  ')}`);
  if (job.kind === 'audio') {
    mkdirSync(join(ROOT, 'promo/video/clips'), { recursive: true });
    writeFileSync(join(ROOT, `promo/video/clips/${id}.wav`), Buffer.from(wav, 'base64'));
  }
  if (job.kind === 'clip') {
    if (!ffmpeg) throw new Error('the script recorded no frames');
    ffmpeg.stdin.end();
    await Promise.all(done);
    const video = join(ROOT, `promo/video/clips/${id}.video.mp4`), audio = join(ROOT, `promo/video/clips/${id}.wav`);
    writeFileSync(audio, Buffer.from(wav, 'base64'));
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', audio, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', join(ROOT, `promo/video/clips/${id}.mp4`)]);
    console.log(`${id}: ${frames} frames (${(frames / 30).toFixed(1)} s)`);
  }
  await ctx.close();
}

function run(cmd, argv) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, argv, { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('close', (code) => (code ? reject(new Error(`${cmd} exited with ${code}`)) : resolve()));
  });
}
