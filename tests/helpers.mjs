import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AssetStore } from '../src/engine/assets.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const readJson = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
export const manifest = readJson('assets/manifest.json');

/** An AssetStore that draws placeholders for everything (no PNG loading). */
export const placeholderAssets = () => new AssetStore({ manifest });

/** A small test level built from rows. '#' wall, '.' floor. */
export function miniLevel(rows, extra = {}) {
  return {
    id: 'test',
    size: [rows[0].length, rows.length],
    walls: { legend: { '#': 'tex_z0_conc_a', L: 'int_switch_lever' }, rows },
    floors: { legend: { '.': 'flr_conc', '#': 'flr_conc', L: 'flr_conc' }, rows },
    ceilings: { legend: { '.': 'cel_conc', '#': 'cel_conc', L: 'cel_conc' }, rows },
    things: [],
    triggers: [],
    ...extra,
  };
}

/** Deterministic Math.random replacement. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const NO_INPUT = { forward: 0, strafe: 0, turn: 0, mouseX: 0, fire: false, firePressed: false, use: false, reload: false, weaponSlot: 0, nextWeapon: 0 };
