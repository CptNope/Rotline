// Level checks shared by the test suite and the editor's live problem list.
// Each problem: { severity: 'error' | 'warning', message, at?: [x, y] }.
// Errors make a level unplayable or broken; warnings are worth a look.

import { SOUND_ALIASES, SOUNDS } from '../audio/synth.js';
import { ACTIONS } from '../game/triggers.js';
import { Level, MARKERS } from './level.js';

/**
 * @param {object} json      a level file
 * @param {Set<string>} ids  every asset ID in the manifest
 */
export function validateLevel(json, ids) {
  const out = [];
  const err = (message, at) => out.push({ severity: 'error', message, at });
  const warn = (message, at) => out.push({ severity: 'warning', message, at });

  let l;
  try {
    l = new Level(json);
  } catch (e) {
    err(`Level can't be read: ${e.message}`);
    return out;
  }

  // Assets and markers
  for (const id of l.assetIds()) if (!ids.has(id)) err(`Unknown asset ID "${id}"`);
  for (const t of l.things) {
    if (t.type.startsWith('ed_') && !MARKERS.includes(t.type)) err(`Unknown marker type "${t.type}"`, [t.x, t.y]);
    if (!l.inside(Math.floor(t.x), Math.floor(t.y))) err(`${t.type} is outside the map`, [t.x, t.y]);
    else if (l.walls[Math.floor(t.y) * l.w + Math.floor(t.x)] !== null) err(`${t.type} is inside a wall`, [t.x, t.y]);
  }
  const ids2 = l.things.map((t) => t.id).filter(Boolean).concat([...l.doors.values()].map((d) => d.id).filter(Boolean));
  for (const id of new Set(ids2.filter((id, i) => ids2.indexOf(id) !== i))) err(`Two things share the id "${id}"`);

  // Cells
  for (let y = 0; y < l.h; y++) {
    for (let x = 0; x < l.w; x++) {
      const open = l.walls[y * l.w + x] === null;
      if (open && !l.floors[y * l.w + x]) err(`No floor under an open cell`, [x, y]);
      if (open && (x === 0 || y === 0 || x === l.w - 1 || y === l.h - 1)) err('Open cell on the map edge: the player could walk off the map', [x, y]);
    }
  }

  // Doors
  for (const d of l.doors.values()) {
    const ew = l.isWall(d.x - 1, d.y) && l.isWall(d.x + 1, d.y);
    const ns = l.isWall(d.x, d.y - 1) && l.isWall(d.x, d.y + 1);
    if (!ew && !ns) err(`Door ${d.id || d.type} needs walls on two opposite sides`, [d.x, d.y]);
  }

  const triggerIds = new Set(l.triggers.map((t) => t.id).filter(Boolean));
  // Triggers something else fires: a `trigger` action, or an enemy's onDeath / onHalf.
  const calledBy = new Set([
    ...l.triggers.flatMap((t) => (t.actions || []).filter((a) => a.do === 'trigger').map((a) => a.target)),
    ...(json.things || []).flatMap((t) => [t.onDeath, t.onHalf]).filter(Boolean),
  ]);
  // Enemy hooks: trigger ids fired on death or at half health
  for (const t of json.things || []) {
    for (const k of ['onDeath', 'onHalf']) {
      if (!t[k]) continue;
      if (!/^(enm|bos)_/.test(t.type)) warn(`${t.type} has ${k}, but only enemies use it`, [t.x, t.y]);
      if (!triggerIds.has(t[k])) err(`${t.type}: ${k} names no trigger "${t[k]}"`, [t.x, t.y]);
    }
  }

  // Player start
  const sx = Math.floor(l.start.x), sy = Math.floor(l.start.y);
  if (!(json.things || []).some((t) => t.type === 'ed_player_start')) err('No player start (ed_player_start)');
  else if (!l.inside(sx, sy) || l.walls[sy * l.w + sx] !== null) err('The player starts inside a wall', [l.start.x, l.start.y]);

  // Triggers
    const markerIds = new Set(l.things.map((t) => t.id).filter(Boolean));
  let hasEnd = false;
  for (const t of l.triggers) {
    const name = t.id || '(trigger without id)';
    if (!t.rect && !t.use && !calledBy.has(t.id)) warn(`${name} has no rect or use cell, and nothing fires it`);
    for (const id of t.requires?.fired || []) if (!triggerIds.has(id)) err(`${name}: requires a trigger "${id}" that doesn't exist`);
    if (t.use && !l.isWall(t.use[0], t.use[1])) err(`${name}: its use cell is not a wall`, t.use);
    for (const a of t.actions || []) {
      if (!ACTIONS.includes(a.do)) { err(`${name}: unknown action "${a.do}"`); continue; }
      if (['open', 'close', 'lock', 'unlock'].includes(a.do) && !l.doorById(a.target)) err(`${name}: no door with id "${a.target}"`);
      if (a.do === 'spawn') {
        if (typeof a.at === 'string' && !markerIds.has(a.at)) err(`${name}: no marker with id "${a.at}"`);
        if (!ids.has(a.what)) err(`${name}: unknown enemy "${a.what}"`);
      }
      if (a.do === 'collapse' && !l.isWall(a.target?.[0], a.target?.[1])) warn(`${name}: nothing to collapse at ${a.target}`, a.target);
      if (a.do === 'trigger' && !triggerIds.has(a.target)) err(`${name}: no trigger with id "${a.target}"`);
      if (a.do === 'shield' && !(json.things || []).some((t) => t.id === a.target && /^(enm|bos)_/.test(t.type))) err(`${name}: "shield" needs the id of an enemy, got "${a.target}"`);
      if (a.do === 'wake' && !(json.things || []).some((t) => t.id === a.target && /^(enm|bos)_/.test(t.type))) err(`${name}: "wake" needs the id of an enemy, got "${a.target}"`);
      if (a.do === 'floor') {
        if (!/^flr_/.test(a.id || '') || !ids.has(a.id)) err(`${name}: "floor" needs a floor ID (flr_…), got "${a.id}"`);
        if (!Array.isArray(a.area) || a.area.length !== 4) err(`${name}: "floor" needs an area [x, y, w, h]`);
      }
      if (a.do === 'sound') {
        if (!SOUNDS[SOUND_ALIASES[a.id] || a.id]) warn(`${name}: no built-in sound "${a.id}" (fine only if assets/audio/sounds.json supplies it)`);
        if (typeof a.at === 'string' && !markerIds.has(a.at)) err(`${name}: no marker with id "${a.at}"`);
      }
      if (a.do === 'end') hasEnd = true;
    }
  }
  if (!hasEnd) warn('No trigger ends the level (an "end" action)');

  // Reachability from the start, through every door; cells behind collapsible walls count.
  if (l.inside(sx, sy) && l.walls[sy * l.w + sx] === null) {
    const seen = new Set([sy * l.w + sx]);
    const queue = [[sx, sy]];
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const i = ny * l.w + nx;
        if (!l.inside(nx, ny) || seen.has(i) || l.walls[i] !== null) continue;
        seen.add(i);
        queue.push([nx, ny]);
      }
    }
    const collapses = l.triggers.some((t) => (t.actions || []).some((a) => a.do === 'collapse'));
    const reachable = (x, y) => seen.has(Math.floor(y) * l.w + Math.floor(x));
    for (const t of l.things) {
      if (!/^(pkp|wpk|enm|bos)_/.test(t.type) || reachable(t.x, t.y)) continue;
      (collapses ? warn : err)(`${t.type} can't be reached from the start`, [t.x, t.y]);
    }
    for (const t of l.triggers.filter((tr) => tr.use)) {
      const [ux, uy] = t.use;
      if (![[ux + 1, uy], [ux - 1, uy], [ux, uy + 1], [ux, uy - 1]].some(([x, y]) => reachable(x, y))) {
        err(`Switch ${t.id || ''} can't be reached`, t.use);
      }
    }
  }
  return out;
}
