// Entry point: loads the manifest and a level, then runs a fixed-step loop.
//
// URL options:
//   ?level=z1_main_street   which level file in levels/ to start on
//   ?placeholders=1         skip PNG loading and draw every asset as a placeholder
//   ?god=1                  the player takes no damage (testing)

import { ASSET_ROOT, SCREEN_H, SCREEN_W, TICK } from './config.js';
import { AssetStore, browserImageLoader } from './engine/assets.js';
import { P } from './engine/color.js';
import { Input } from './engine/input.js';
import { Renderer } from './engine/renderer.js';
import { Hud } from './game/hud.js';
import { World } from './game/world.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
canvas.width = SCREEN_W;
canvas.height = SCREEN_H;
const image = ctx.createImageData(SCREEN_W, SCREEN_H);
const pixels = new Uint32Array(image.data.buffer);

function fit() {
  const scale = Math.max(1, Math.floor(Math.min(innerWidth / SCREEN_W, innerHeight / SCREEN_H)));
  canvas.style.width = `${SCREEN_W * scale}px`;
  canvas.style.height = `${SCREEN_H * scale}px`;
}
addEventListener('resize', fit);
fit();

const fetchJson = async (path) => {
  const res = await fetch(ASSET_ROOT + path);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
};

class Game {
  constructor(assets, levels) {
    this.assets = assets;
    this.levels = levels;
    this.renderer = new Renderer();
    this.hud = new Hud();
    this.input = new Input(canvas);
    this.world = null;
    this.mode = 'title'; // title | playing | paused
    this.acc = 0;
    this.last = performance.now();
    canvas.addEventListener('click', () => this.input.lock());
    document.addEventListener('pointerlockchange', () => {
      if (this.input.locked) this.mode = this.world ? 'playing' : this.mode;
      else if (this.mode === 'playing') this.mode = 'paused';
    });
    window.rotline = this; // handy from the dev console
  }

  async loadLevel(id) {
    const entry = this.levels.find((l) => l.id === id) || this.levels[0];
    const json = await fetchJson(entry.file);
    await this.assets.load(World.assetIds(json));
    this.levelId = entry.id;
    this.world = new World(this.assets, json, { god: params.has('god') });
    this.world.message(entry.name || json.name, 3);
  }

  start() {
    requestAnimationFrame((t) => this.frame(t));
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    if (this.mode === 'title') {
      this.drawTitle();
      if (this.input.locked && this.world) this.mode = 'playing';
    } else if (this.mode === 'paused') {
      this.drawWorld(0);
      this.renderer.tint({ r: 11, g: 10, b: 12, a: 0.6 });
      this.hud.center(this.renderer.buf, 'PAUSED', 70, P('n7'), 3);
      this.hud.center(this.renderer.buf, 'CLICK TO RESUME', 96, P('n6'));
      this.input.snapshot();
    } else {
      this.acc += dt;
      let steps = 0;
      while (this.acc >= TICK && steps < 6) {
        const input = this.input.snapshot();
        if (input.map) this.hud.showMap = !this.hud.showMap;
        if (input.enter && this.world.state !== 'playing') { this.advance(); break; }
        this.world.update(TICK, input);
        this.acc -= TICK;
        steps++;
      }
      this.drawWorld(dt);
    }
    pixels.set(this.renderer.buf);
    ctx.putImageData(image, 0, 0);
    requestAnimationFrame((t) => this.frame(t));
  }

  async advance() {
    const w = this.world;
    if (w.state === 'dead') return this.loadLevel(this.levelId);
    const i = this.levels.findIndex((l) => l.id === this.levelId);
    const next = w.next || this.levels[i + 1]?.id || this.levels[0].id;
    return this.loadLevel(next);
  }

  drawWorld(dt) {
    this.renderer.render(this.world);
    this.hud.draw(this.renderer, this.world, dt);
  }

  drawTitle() {
    const r = this.renderer;
    r.blit(this.assets.frame('ui_title_bg'), 0, 0);
    const h = this.hud;
    h.center(r.buf, 'CLICK TO START', 120, P('x1'));
    const help = ['WASD MOVE   MOUSE LOOK   CLICK FIRE', 'E USE   R RELOAD   1-8 WEAPONS   TAB MAP'];
    help.forEach((s, i) => h.center(r.buf, s, 150 + i * 9, P('n6')));
    const st = this.assets.stats;
    h.center(r.buf, `${st.real} PNGS   ${st.placeholder} PLACEHOLDERS`, 200, P('n4'));
  }
}

async function boot() {
  const manifest = await fetchJson('assets/manifest.json');
  // assets/present.json (written by `npm run check:assets`) lists the PNGs that exist.
  // Without it, every manifest file is tried and missing ones fall back to placeholders.
  const present = await fetchJson('assets/present.json').then((l) => new Set(l)).catch(() => null);
  const load = browserImageLoader(ASSET_ROOT);
  const loadImage = params.has('placeholders') ? null
    : present ? (file) => (present.has(file) ? load(file) : Promise.resolve(null)) : load;
  const assets = new AssetStore({ manifest, loadImage });
  await assets.load(['ui_title_bg']);
  const levels = await fetchJson('levels/index.json');
  const game = new Game(assets, levels);
  await game.loadLevel(params.get('level') || levels[0].id);
  document.getElementById('loading')?.remove();
  game.start();
}

boot().catch((err) => {
  console.error(err);
  const el = document.getElementById('loading');
  if (el) el.textContent = `Failed to start: ${err.message}`;
});
