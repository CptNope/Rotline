// The game's menus: title, pause, settings, levels (with import and export),
// and controls. Plain HTML over the game canvas, so they work with a keyboard,
// a mouse or a screen reader, and can open files.

import { formatLevel } from '../editor/model.js';
import { PRESET_ORDER, PRESETS } from '../engine/present.js';
import { customLevels, DEFAULT_SETTINGS, progress } from '../engine/storage.js';
import { validateLevel } from '../engine/validate.js';

const CONTROLS = [
  ['W A S D / arrows', 'Move and strafe / turn'],
  ['Mouse', 'Look around, up and down (click the game to capture the mouse)'],
  ['Page Up / Page Down', 'Look up / down'],
  ['Home or C', 'Look straight ahead'],
  ['Left click / Ctrl', 'Fire'],
  ['E / Space', 'Use doors, switches and the exit'],
  ['R', 'Reload'],
  ['1–8, mouse wheel', 'Choose a weapon'],
  ['Shift', 'Walk'],
  ['Tab', 'Automap'],
  ['V', 'Next video preset'],
  ['Esc', 'Pause menu'],
  ['Enter', 'Continue after dying or finishing a level'],
];

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e[k] = v;
    else if (k === 'class') e.className = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
  return e;
}

export class Menu {
  /**
   * @param game  the running game: settings, levels, assetIds, audio, and the actions
   *              newGame, continueGame, startLevel, resume, restart, quitToTitle,
   *              applySettings, openEditor
   */
  constructor(game, root) {
    this.game = game;
    this.root = root;
    this.stack = [];
    this.note = null; // { text, kind } shown on the levels screen after an import
    addEventListener('keydown', (e) => this.onKey(e), true);
    root.addEventListener('focusin', (e) => {
      if (e.target.matches('button, input, select') && this.pointerFocus !== e.target) this.sound('ui_move');
      this.pointerFocus = null;
    });
    root.addEventListener('pointerdown', (e) => { this.pointerFocus = e.target.closest('button, input, select'); });
  }

  get isOpen() {
    return this.stack.length > 0;
  }

  get screen() {
    return this.stack[this.stack.length - 1] || null;
  }

  open(screen) {
    this.stack = [screen];
    this.render();
  }

  push(screen) {
    this.sound('ui_select');
    this.stack.push(screen);
    this.render();
  }

  back() {
    if (this.stack.length > 1) {
      this.sound('ui_back');
      this.stack.pop();
      this.render();
    } else if (this.screen === 'pause') {
      this.game.resume();
    } else if (this.screen === 'ending') {
      this.open('title');
    }
  }

  close() {
    this.stack = [];
    this.root.classList.remove('open');
    this.root.replaceChildren();
  }

  sound(id) {
    this.game.audio.play(id, { volume: 0.6 });
  }

  onKey(e) {
    if (!this.isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.back();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = [...this.root.querySelectorAll('button:not([disabled]), input, select')];
      if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement);
      const next = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
      next.focus();
    }
  }

  render() {
    const build = { title: () => this.title(), ending: () => this.ending(), pause: () => this.pause(), settings: () => this.settings(), levels: () => this.levelsScreen(), controls: () => this.controls() }[this.screen];
    const panel = build();
    this.root.replaceChildren(panel);
    this.root.classList.add('open');
    this.root.dataset.screen = this.screen;
    // Focus the first control, so the keyboard works straight away.
    (panel.querySelector('[autofocus]') || panel.querySelector('button, input, select'))?.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- screens
  button(label, onclick, { quiet = false, ...attrs } = {}) {
    return el('button', { type: 'button', ...attrs, onclick: (e) => { if (!quiet) this.sound('ui_select'); onclick(e); } }, label);
  }

  title() {
    const g = this.game;
    const saved = progress.get();
    const savedLevel = saved && g.levels.find((l) => l.id === saved.levelId);
    return el('div', { class: 'panel title' },
      g.hasLogo ? null : el('h1', {}, 'ROTLINE'),
      el('p', { class: 'tag' }, 'Cross the dead city. Reach the wall.'),
      el('nav', {},
        savedLevel ? this.button(`Continue: ${savedLevel.name}`, () => g.continueGame(), { autofocus: true, quiet: true }) : null,
        this.button('New game', () => g.newGame(), { autofocus: !savedLevel, quiet: true }),
        this.button('Levels', () => this.push('levels'), { quiet: true }),
        this.button('Level editor', () => g.openEditor()),
        this.button('Settings', () => this.push('settings'), { quiet: true }),
        this.button('Controls', () => this.push('controls'), { quiet: true })),
      g.artCount.total ? el('p', { class: 'foot' }, `Art: ${g.artCount.done} of ${g.artCount.total} images finished`) : null);
  }

  ending() {
    const g = this.game;
    return el('div', { class: 'panel wide ending' },
      el('h2', {}, 'Beyond the wall'),
      el('p', { class: 'story' }, 'The Hive Heart is dead, and the Bloom goes still around it. On the old helipad the evac rotors flatten the dead grass.'),
      el('p', { class: 'story' }, 'Eleven years after the Rot, you are the last one out of the city.'),
      el('p', { class: 'tag' }, 'Thanks for playing Rotline.'),
      el('nav', {},
        this.button('Back to title', () => this.open('title'), { autofocus: true }),
        this.button('Play again', () => g.newGame(), { quiet: true }),
        this.button('Levels', () => this.push('levels'), { quiet: true })));
  }

  pause() {
    const g = this.game;
    return el('div', { class: 'panel' },
      el('h2', {}, 'Paused'),
      el('p', { class: 'tag' }, g.levelName || ''),
      el('nav', {},
        this.button('Resume', () => g.resume(), { autofocus: true, quiet: true }),
        this.button('Restart level', () => g.restart()),
        this.button('Levels', () => this.push('levels'), { quiet: true }),
        this.button('Settings', () => this.push('settings'), { quiet: true }),
        this.button('Controls', () => this.push('controls'), { quiet: true }),
        this.button('Level editor', () => g.openEditor()),
        this.button('Quit to title', () => g.quitToTitle())));
  }

  settings() {
    const g = this.game;
    const s = g.settings;
    const set = (k, v) => { s[k] = v; g.applySettings(); };
    const slider = (label, key, min, max, step, fmt) => {
      const out = el('output', {}, fmt(s[key]));
      const input = el('input', { type: 'range', min, max, step, 'aria-label': label });
      input.value = s[key];
      input.oninput = () => { set(key, Number(input.value)); out.textContent = fmt(s[key]); };
      input.onchange = () => { if (key === 'sfx' || key === 'master') g.audio.play('pickup_item'); };
      return el('label', { class: 'setting' }, el('span', {}, label), input, out);
    };
    const toggle = (label, key, hint) => {
      const input = el('input', { type: 'checkbox' });
      input.checked = Boolean(s[key]);
      input.onchange = () => set(key, input.checked);
      return el('label', { class: 'setting toggle' }, el('span', {}, label, hint ? el('small', {}, hint) : null), input);
    };
    const pct = (v) => `${Math.round(v * 100)}%`;
    const video = el('div', { class: 'segmented', role: 'radiogroup', 'aria-label': 'Video preset' },
      PRESET_ORDER.map((p) => {
        const b = this.button(PRESETS[p].label || p, () => { set('video', p); this.render(); }, { role: 'radio', 'aria-checked': String(s.video === p), class: s.video === p ? 'on' : '' });
        return b;
      }));
    const help = { arcade: 'Sharp pixels that fill the screen, glow on lights and fire, scanlines.', clean: 'Sharp pixels that fill the screen, nothing else.', off: 'Whole-number scaling with black borders, the original look.' };
    const scales = ['auto', 1, 2, 3, 4];
    const res = (n) => `${384 * n}×${216 * n}`;
    const scaleRow = el('div', { class: 'segmented', role: 'radiogroup', 'aria-label': 'Render resolution' },
      scales.map((v) => this.button(v === 'auto' ? 'Auto' : `${v}×`, () => { set('renderScale', v); this.render(); },
        { role: 'radio', 'aria-checked': String(s.renderScale === v), class: s.renderScale === v ? 'on' : '', title: v === 'auto' ? 'Pick the highest that runs smoothly' : res(v) })));
    const arts = [['auto', 'Auto'], ['classic', 'Classic'], ['high', 'High']];
    const artRow = el('div', { class: 'segmented', role: 'radiogroup', 'aria-label': 'Art detail' },
      arts.map(([v, label]) => this.button(label, () => { set('artDetail', v); this.render(); },
        { role: 'radio', 'aria-checked': String(s.artDetail === v), class: s.artDetail === v ? 'on' : '', disabled: !g.hd && v !== 'classic' ? '' : null })));
    const inUse = g.artDetail === 'high'
      ? (g.artLoading || g.assets.detailPending.size ? 'High-res art is loading…' : g.world ? `High-res art in use (${Math.round(g.artMegabytes())} MB of memory for this level).` : 'High-res art in use.')
      : 'Classic art in use.';
    const artHint = !g.hd ? 'This copy of the game has no high-res art (assets-hd/).'
      : `${{ auto: 'Auto uses the high-res art unless this device is short on memory.', classic: 'The original 64 × 64 pixel art.', high: 'The art at up to 4× the detail, cut from the original generations, and calm instead of shimmering in the distance. Sharpest at render resolution 3× or 4×.' }[s.artDetail]} ${inUse}`;
    const now = g.renderer.scale;
    const scaleHint = s.renderScale === 'auto'
      ? `Auto picks the sharpest the computer can draw at full speed, up to your screen's resolution. Right now: ${now}× (${res(now)}).`
      : `${res(s.renderScale)}. ${{ 1: 'The original look: chunky, and distant walls and sprites lose detail.', 2: 'Clearer at a distance; light on any computer.', 3: 'Sharp; wants a reasonably fast computer.', 4: 'Sharpest; can drop below 60 fps on slower computers.' }[s.renderScale]}`;
    return el('div', { class: 'panel wide' },
      el('h2', {}, 'Settings'),
      el('h3', {}, 'Video'),
      el('p', { class: 'label' }, 'Look'),
      video,
      el('p', { class: 'hint' }, help[s.video] || ''),
      el('p', { class: 'label' }, 'Render resolution'),
      scaleRow,
      el('p', { class: 'hint' }, scaleHint, ' The status bar and weapon keep their pixel-art size.', g.presenter.webgl ? '' : ' (This browser has no WebGL, so the picture is shown at 1×.)'),
      el('p', { class: 'label' }, 'Art detail'),
      artRow,
      el('p', { class: 'hint' }, artHint),
      el('h3', {}, 'Sound'),
      g.audio.ctx ? null : el('p', { class: 'hint' }, 'Sound starts after your first click or key press.'),
      slider('Master volume', 'master', 0, 1, 0.05, pct),
      slider('Effects', 'sfx', 0, 1, 0.05, pct),
      slider('Music', 'music', 0, 1, 0.05, pct),
      el('h3', {}, 'Controls'),
      slider('Mouse sensitivity', 'sensitivity', 0.2, 3, 0.1, (v) => `${v.toFixed(1)}×`),
      toggle('Invert mouse up/down', 'invertY'),
      toggle('View bob', 'viewBob', 'The view and weapon sway as you walk'),
      el('h3', {}, 'Game'),
      toggle('Invincible', 'god', 'Take no damage. For exploring and testing levels'),
      toggle('Show FPS', 'showFps'),
      el('nav', { class: 'row' },
        this.button('Reset to defaults', () => { Object.assign(s, DEFAULT_SETTINGS); g.applySettings(); this.render(); }),
        this.button('Back', () => this.back(), { quiet: true })));
  }

  controls() {
    return el('div', { class: 'panel wide' },
      el('h2', {}, 'Controls'),
      el('table', {}, el('tbody', {}, CONTROLS.map(([k, v]) => el('tr', {}, el('th', {}, k), el('td', {}, v))))),
      el('nav', {}, this.button('Back', () => this.back(), { autofocus: true, quiet: true })));
  }

  levelsScreen() {
    const g = this.game;
    const custom = customLevels.list();
    const row = (name, id, actions) => el('li', {}, el('span', { class: 'name' }, name, el('small', {}, id)), el('span', { class: 'actions' }, actions));
    const file = el('input', { type: 'file', accept: '.json,application/json', multiple: true, hidden: true });
    file.onchange = () => this.importFiles([...file.files]);
    return el('div', { class: 'panel wide' },
      el('h2', {}, 'Levels'),
      this.note ? el('p', { class: `note ${this.note.kind}`, role: 'status' }, this.note.text) : null,
      el('h3', {}, 'Campaign'),
      el('ul', { class: 'levels' }, g.levels.map((l, i) => row(`${i + 1}. ${l.name}`, l.id, [
        this.button('Play', () => g.startLevel(l.id), { quiet: true }),
        this.button('Edit', () => g.openEditor(`?level=${encodeURIComponent(l.id)}`)),
        this.button('Export', () => this.exportLevel(l.id)),
      ]))),
      el('h3', {}, 'Your levels'),
      el('p', { class: 'hint' }, 'Kept in this browser. Import a level file, or use “Add to game” in the editor. Export to share one or to add it to the campaign.'),
      custom.length
        ? el('ul', { class: 'levels' }, custom.map(({ json, source }) => row(json.name || json.id, `${json.id} · ${source === 'editor' ? 'from the editor' : 'imported'}`, [
          this.button('Play', () => g.startLevel(`@custom:${json.id}`), { quiet: true }),
          this.button('Edit', () => g.openEditor(`?custom=${encodeURIComponent(json.id)}`)),
          this.button('Export', () => this.download(json)),
          this.button('Delete', () => {
            if (!confirm(`Delete "${json.name || json.id}" from this browser?`)) return;
            customLevels.remove(json.id);
            this.note = { text: `Deleted ${json.id}.`, kind: 'ok' };
            this.render();
          }),
        ])))
        : el('p', { class: 'empty' }, 'None yet.'),
      file,
      el('nav', { class: 'row' },
        this.button('Import level file…', () => file.click()),
        this.button('Open the editor', () => g.openEditor()),
        this.button('Back', () => { this.note = null; this.back(); }, { quiet: true })));
  }

  // ---------------------------------------------------------------- import and export
  async importFiles(files) {
    const g = this.game;
    const done = [], failed = [];
    for (const f of files) {
      try {
        const json = JSON.parse(await f.text());
        if (!json || typeof json !== 'object' || !Array.isArray(json.size) || !json.id) throw new Error("it isn't a Rotline level (no id or size)");
        const problems = validateLevel(json, g.assetIds);
        const errors = problems.filter((p) => p.severity === 'error');
        const kinds = [...new Set(errors.map((p) => p.message))];
        if (errors.length) throw new Error(`${errors.length} problem${errors.length === 1 ? '' : 's'}, such as: ${kinds.slice(0, 2).join('; ')}. Open it in the editor to see and fix them`);
        const replacing = customLevels.get(json.id);
        if (replacing && !confirm(`Replace your level "${json.id}" with the one in ${f.name}?`)) continue;
        if (!customLevels.put(json, 'import')) throw new Error('browser storage is full or turned off');
        done.push(json.name || json.id);
      } catch (err) {
        failed.push(`${f.name}: ${err.message}`);
      }
    }
    this.note = failed.length
      ? { text: `${done.length ? `Imported ${done.join(', ')}. ` : ''}Couldn't import ${failed.join(' | ')}`, kind: 'error' }
      : { text: `Imported ${done.join(', ')}.`, kind: 'ok' };
    this.sound(failed.length ? 'door_locked' : 'pickup_key');
    this.render();
  }

  async exportLevel(id) {
    const entry = this.game.levels.find((l) => l.id === id);
    const json = await (await fetch(entry.file)).json();
    this.download(json);
  }

  download(json) {
    const url = URL.createObjectURL(new Blob([formatLevel(json)], { type: 'application/json' }));
    const a = el('a', { href: url, download: `${json.id}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
