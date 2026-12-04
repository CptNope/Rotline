// Entry point: loads the manifest and a level, then runs a fixed-step loop.
//
// URL options:
//   ?level=z1_main_street   which level file in levels/ to start on
//   ?placeholders=1         skip PNG loading and draw every asset as a placeholder
//   ?god=1                  the player takes no damage (testing)
//   ?video=arcade|clean|off  screen filter preset (V cycles it in game; the choice is remembered)
//   ?level=@editor          play the level the editor just handed over (its Playtest button)

import { ASSET_ROOT, TICK } from './config.js';
import { AssetStore, browserImageLoader } from './engine/assets.js';
import { P } from './engine/color.js';
import { Input } from './engine/input.js';
import { PRESETS, Presenter } from './engine/present.js';
import { Renderer } from './engine/renderer.js';
import { Hud } from './game/hud.js';
import { World } from './game/world.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('screen');

// Video preset: URL first, then the last choice (browser storage can be unavailable; that's fine).
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* not saved */ } },
};
const savedVideo = params.get('video') || store.get('rotline.video') || 'arcade';
const presenter = new Presenter(canvas, PRESETS[savedVideo] ? savedVideo : 'arcade');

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

  /** Load a level. `kit` is the gear carried in from the last level (null = the level's startKit). */
  async loadLevel(id, kit = null) {
    let entry, json;
    if (id === '@editor') {
      json = JSON.parse(store.get('rotline.editor.playtest') || 'null');
      if (!json) throw new Error('No playtest level from the editor');
      entry = { id: '@editor', name: `Playtest: ${json.name || json.id}` };
    } else {
      entry = this.levels.find((l) => l.id === id) || this.levels[0];
      json = await fetchJson(entry.file);
    }
    await this.assets.load(World.assetIds(json));
    this.levelId = entry.id;
    this.levelKit = kit; // dying restarts the level with the gear you entered it with
    this.world = new World(this.assets, json, { god: params.has('god'), kit });
    this.world.message(entry.name || json.name, 3);
  }

  start() {
    requestAnimationFrame((t) => this.frame(t));
  }

  frame(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    if (this.input.was('video')) {
      store.set('rotline.video', presenter.cycle());
      this.world?.message(`Video: ${presenter.label}`, 1.5);
      this.input.pressed.delete('KeyV');
    }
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
    presenter.present(this.renderer.buf, this.mode === 'title' ? null : this.renderer.glow);
    requestAnimationFrame((t) => this.frame(t));
  }

  async advance() {
    const w = this.world;
    if (w.state === 'dead' || this.levelId === '@editor') return this.loadLevel(this.levelId, this.levelKit);
    const i = this.levels.findIndex((l) => l.id === this.levelId);
    const next = w.next || this.levels[i + 1]?.id;
    if (!next) return this.loadLevel(this.levels[0].id); // finished the last level: new game
    return this.loadLevel(next, w.player.snapshot());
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
    const help = ['WASD MOVE   MOUSE LOOK   CLICK FIRE', 'E USE   R RELOAD   1-8 WEAPONS   TAB MAP', `V VIDEO: ${presenter.label}`];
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
