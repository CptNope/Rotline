// The editor's level model: grids, things, triggers and lights, with undo.
// Pure data (no DOM), so it's unit-tested under node. Reads any grid form
// the engine reads; always writes the legend form, reusing a file's
// existing legend characters so diffs stay small.

import { decodeGrid } from '../engine/level.js';

export const GRID_LAYERS = ['walls', 'floors', 'ceilings'];
const POOL = '#ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@$%&*+=?!~^<>;:/|';
const clone = (v) => JSON.parse(JSON.stringify(v));

export class EditorLevel {
  constructor(json) {
    this.undoStack = [];
    this.redoStack = [];
    this.load(json);
  }

  /** A new level: a sealed box of walls with floors and ceilings everywhere. */
  static blank({ id = 'new_level', name = 'New level', zone = 'Z1', w = 32, h = 24 } = {}) {
    const rows = (inner, edge) => Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? edge : inner)).join(''));
    return {
      version: 1, id, name, zone, size: [w, h], sky: 'sky_dusk', ambient: 190,
      walls: { legend: { '#': 'tex_z0_conc_a' }, rows: rows('.', '#') },
      floors: { legend: { o: 'flr_conc' }, rows: rows('o', 'o') },
      ceilings: { legend: { k: 'cel_conc' }, rows: rows('k', 'k') },
      lights: [],
      things: [{ type: 'ed_player_start', x: 1.5, y: 1.5, angle: 0 }],
      triggers: [],
    };
  }

  load(json) {
    const j = clone(json);
    [this.w, this.h] = j.size;
    this.grids = {};
    this.legends = {};
    for (const layer of GRID_LAYERS) {
      this.grids[layer] = decodeGrid(j[layer], this.w, this.h, layer);
      this.legends[layer] = j[layer]?.legend ? { ...j[layer].legend } : {};
    }
    this.things = j.things || [];
    this.triggers = j.triggers || [];
    this.lights = j.lights || [];
    this.keyOrder = Object.keys(j);
    this.meta = {};
    for (const [k, v] of Object.entries(j)) {
      if (![...GRID_LAYERS, 'things', 'triggers', 'lights', 'size'].includes(k)) this.meta[k] = v;
    }
  }

  // ---------------------------------------------------------------- grids
  inside(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  get(layer, x, y) {
    return this.inside(x, y) ? this.grids[layer][y * this.w + x] : null;
  }

  set(layer, x, y, id) {
    if (!this.inside(x, y)) return false;
    const i = y * this.w + x;
    if (this.grids[layer][i] === (id || null)) return false;
    this.grids[layer][i] = id || null;
    return true;
  }

  fillRect(layer, x0, y0, x1, y1, id) {
    const [ax, bx] = [Math.min(x0, x1), Math.max(x0, x1)];
    const [ay, by] = [Math.min(y0, y1), Math.max(y0, y1)];
    let changed = 0;
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) changed += this.set(layer, x, y, id);
    return changed;
  }

  /** Flood fill the area of cells matching (x, y)'s value, 4-connected. */
  floodFill(layer, x, y, id) {
    if (!this.inside(x, y)) return 0;
    const from = this.get(layer, x, y);
    if (from === (id || null)) return 0;
    const stack = [[x, y]];
    let changed = 0;
    while (stack.length) {
      const [cx, cy] = stack.pop();
      if (!this.inside(cx, cy) || this.get(layer, cx, cy) !== from) continue;
      this.set(layer, cx, cy, id);
      changed++;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
    return changed;
  }

  /** Resize, keeping the top-left. New cells get floors and ceilings copied from the edge, walls empty. */
  resize(w, h) {
    const old = { w: this.w, h: this.h, grids: this.grids };
    this.w = w;
    this.h = h;
    this.grids = {};
    for (const layer of GRID_LAYERS) {
      const g = new Array(w * h).fill(null);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const sx = Math.min(x, old.w - 1), sy = Math.min(y, old.h - 1);
          const inside = x < old.w && y < old.h;
          g[y * w + x] = inside || layer !== 'walls' ? old.grids[layer][sy * old.w + sx] : null;
        }
      }
      this.grids[layer] = g;
    }
    this.things = this.things.filter((t) => t.x < w && t.y < h);
  }

  // ---------------------------------------------------------------- things
  /** Thing nearest (x, y) within `r`, or null. */
  thingAt(x, y, r = 0.45) {
    let best = null, bestD = r;
    for (const t of this.things) {
      const cx = isDoor(t.type) ? t.x + 0.5 : t.x, cy = isDoor(t.type) ? t.y + 0.5 : t.y;
      const d = Math.hypot(cx - x, cy - y);
      if (d < bestD) { best = t; bestD = d; }
    }
    return best;
  }

  addThing(type, x, y) {
    const t = isDoor(type) ? { type, x: Math.floor(x), y: Math.floor(y) } : { type, x: snap(x), y: snap(y) };
    if (type.startsWith('enm_') || type.startsWith('bos_') || type.startsWith('dcl_') || type === 'ed_player_start') t.angle = 0;
    if (isDoor(type) || type === 'ed_spawner') t.id = this.uniqueId(isDoor(type) ? 'door' : 'sp');
    if (type === 'ed_player_start') this.things = this.things.filter((o) => o.type !== 'ed_player_start');
    this.things.push(t);
    return t;
  }

  moveThing(t, x, y) {
    if (isDoor(t.type)) { t.x = Math.floor(x); t.y = Math.floor(y); } else { t.x = snap(x); t.y = snap(y); }
  }

  removeThing(t) {
    this.things = this.things.filter((o) => o !== t);
  }

  // ---------------------------------------------------------------- triggers and lights
  addTrigger(rect, use = null) {
    const t = { id: this.uniqueId('t'), ...(use ? { use } : { rect }), actions: [{ do: 'message', text: 'Something stirs.' }] };
    this.triggers.push(t);
    return t;
  }

  removeTrigger(t) {
    this.triggers = this.triggers.filter((o) => o !== t);
  }

  triggerAt(x, y) {
    const cx = Math.floor(x), cy = Math.floor(y);
    return this.triggers.find((t) => t.use && t.use[0] === cx && t.use[1] === cy)
      || [...this.triggers].reverse().find((t) => t.rect && x >= t.rect[0] && y >= t.rect[1] && x < t.rect[0] + t.rect[2] && y < t.rect[1] + t.rect[3])
      || null;
  }

  addLight(area, level = 120) {
    const l = { area, level };
    this.lights.push(l);
    return l;
  }

  removeLight(l) {
    this.lights = this.lights.filter((o) => o !== l);
  }

  lightAt(x, y) {
    return [...this.lights].reverse().find(({ area: a }) => x >= a[0] && y >= a[1] && x < a[0] + a[2] && y < a[1] + a[3]) || null;
  }

  uniqueId(prefix) {
    const used = new Set([...this.things.map((t) => t.id), ...this.triggers.map((t) => t.id)].filter(Boolean));
    let n = 1;
    while (used.has(`${prefix}_${n}`)) n++;
    return `${prefix}_${n}`;
  }

  // ---------------------------------------------------------------- undo
  /** Call before every edit; the editor batches a whole drag into one checkpoint. */
  checkpoint() {
    this.undoStack.push(JSON.stringify(this.toJSON()));
    if (this.undoStack.length > 200) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  undo() {
    if (!this.undoStack.length) return false;
    this.redoStack.push(JSON.stringify(this.toJSON()));
    this.restore(this.undoStack.pop());
    return true;
  }

  redo() {
    if (!this.redoStack.length) return false;
    this.undoStack.push(JSON.stringify(this.toJSON()));
    this.restore(this.redoStack.pop());
    return true;
  }

  restore(text) {
    const { undoStack, redoStack } = this;
    this.load(JSON.parse(text));
    this.undoStack = undoStack;
    this.redoStack = redoStack;
  }

  // ---------------------------------------------------------------- output
  encode(layer) {
    const ids = [...new Set(this.grids[layer].filter(Boolean))];
    const old = this.legends[layer];
    const byId = new Map(Object.entries(old).map(([ch, id]) => [id, ch]));
    const legend = {};
    const taken = new Set(['.', ' ']);
    for (const id of ids) {
      const ch = byId.get(id);
      if (ch && !taken.has(ch)) { legend[ch] = id; taken.add(ch); }
    }
    for (const id of ids) {
      if (Object.values(legend).includes(id)) continue;
      const ch = [...POOL].find((c) => !taken.has(c));
      if (!ch) throw new Error(`Too many different ${layer} IDs for one level`);
      legend[ch] = id;
      taken.add(ch);
    }
    this.legends[layer] = legend;
    const inv = new Map(Object.entries(legend).map(([ch, id]) => [id, ch]));
    const rows = [];
    for (let y = 0; y < this.h; y++) {
      let row = '';
      for (let x = 0; x < this.w; x++) row += inv.get(this.grids[layer][y * this.w + x]) || '.';
      rows.push(row);
    }
    return { legend, rows };
  }

  toJSON() {
    const body = {
      ...this.meta,
      size: [this.w, this.h],
      walls: this.encode('walls'),
      floors: this.encode('floors'),
      ceilings: this.encode('ceilings'),
      lights: this.lights,
      things: this.things,
      triggers: this.triggers,
    };
    // Keep the file's own key order where it had one.
    const order = [...this.keyOrder, 'version', 'id', 'name', 'zone', 'size', 'sky', 'ambient', 'startKit', ...GRID_LAYERS, 'lights', 'things', 'triggers'];
    const out = {};
    for (const k of order) if (k in body && !(k in out)) out[k] = body[k];
    for (const k of Object.keys(body)) if (!(k in out)) out[k] = body[k];
    if (!out.lights.length) delete out.lights;
    return out;
  }
}

export const isDoor = (type) => (type.startsWith('int_door_') && type !== 'int_door_jamb' && type !== 'int_door_exit') || type === 'int_secret_crack';
/** Things snap to a quarter cell; cell centres (x.5) are on that grid. */
export const snap = (v) => Math.round(v * 4) / 4;

/**
 * Format a level the way the hand-written files are laid out: one grid row
 * per line, one thing per line, one trigger action per line.
 */
export function formatLevel(level) {
  // Compact, spaced JSON on one line. Built structurally, so string contents are never touched.
  const j = (v) => {
    if (Array.isArray(v)) return `[${v.map(j).join(', ')}]`;
    if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${j(x)}`).join(', ')} }`;
    return JSON.stringify(v);
  };
  const lines = ['{'];
  const keys = Object.keys(level);
  keys.forEach((k, ki) => {
    const v = level[k];
    const comma = ki < keys.length - 1 ? ',' : '';
    if (GRID_LAYERS.includes(k) && v?.rows) {
      lines.push(`  "${k}": {`);
      lines.push(`    "legend": ${j(v.legend)},`);
      lines.push('    "rows": [');
      v.rows.forEach((r, i) => lines.push(`      ${JSON.stringify(r)}${i < v.rows.length - 1 ? ',' : ''}`));
      lines.push('    ]');
      lines.push(`  }${comma}`);
    } else if ((k === 'things' || k === 'lights') && Array.isArray(v)) {
      lines.push(`  "${k}": [`);
      v.forEach((t, i) => lines.push(`    ${j(t)}${i < v.length - 1 ? ',' : ''}`));
      lines.push(`  ]${comma}`);
    } else if (k === 'triggers' && Array.isArray(v)) {
      lines.push('  "triggers": [');
      v.forEach((t, i) => {
        const { actions = [], ...head } = t;
        lines.push(`    ${j(head).replace(/ \}$/, '')}, "actions": [`);
        actions.forEach((a, ai) => lines.push(`      ${j(a)}${ai < actions.length - 1 ? ',' : ''}`));
        lines.push(`    ]}${i < v.length - 1 ? ',' : ''}`);
      });
      lines.push(`  ]${comma}`);
    } else {
      lines.push(`  "${k}": ${j(v)}${comma}`);
    }
  });
  lines.push('}');
  return `${lines.join('\n')}\n`;
}
