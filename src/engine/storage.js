// What the game keeps in browser storage: settings, campaign progress and
// levels imported or sent over from the editor. Storage can be unavailable
// (private windows, blocked cookies); everything still works, it just isn't kept.

export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } },
  remove(k) { try { localStorage.removeItem(k); } catch { /* nothing to do */ } },
  json(k, fallback = null) { try { return JSON.parse(this.get(k)) ?? fallback; } catch { return fallback; } },
};

// ------------------------------------------------------------------ settings
export const DEFAULT_SETTINGS = Object.freeze({
  video: 'arcade', // arcade | clean | off (src/engine/present.js)
  renderScale: 'auto', // 'auto' or 1..4: the 3D view at 384 x 216 times this (src/engine/renderer.js)
  artDetail: 'auto', // 'auto' | 'classic' | 'high': draw with the high-res art in assets-hd/ (src/engine/detail.js)
  master: 0.8, sfx: 0.9, music: 0.6, // 0..1
  sensitivity: 1, // mouse look multiplier
  invertY: false,
  viewBob: true,
  showFps: false,
  god: false, // "Invincible": take no damage
});

export function loadSettings() {
  const saved = store.json('rotline.settings', {});
  const s = { ...DEFAULT_SETTINGS, ...saved };
  // The video preset used to be saved on its own.
  const oldVideo = store.get('rotline.video');
  if (!saved.video && oldVideo) s.video = oldVideo;
  return s;
}

export function saveSettings(s) {
  store.set('rotline.settings', JSON.stringify(s));
}

// ------------------------------------------------------------------ progress
/** The campaign level you're on and the gear you arrived with, for Continue. */
export const progress = {
  get: () => store.json('rotline.progress'),
  set: (levelId, kit) => store.set('rotline.progress', JSON.stringify({ levelId, kit, at: Date.now() })),
  clear: () => store.remove('rotline.progress'),
};

// ------------------------------------------------------------------ custom levels
const KEY = 'rotline.customLevels';

/** Levels kept in this browser: imported files and levels sent from the editor. */
export const customLevels = {
  list() {
    return store.json(KEY, []).filter((l) => l?.json?.id);
  },
  get(id) {
    return this.list().find((l) => l.json.id === id)?.json || null;
  },
  /** Add or replace a level by its id. Returns false if storage is full or unavailable. */
  put(json, source = 'import') {
    const all = this.list().filter((l) => l.json.id !== json.id);
    all.push({ json, source, at: Date.now() });
    return store.set(KEY, JSON.stringify(all));
  },
  remove(id) {
    store.set(KEY, JSON.stringify(this.list().filter((l) => l.json.id !== id)));
  },
};
