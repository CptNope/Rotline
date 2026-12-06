// Decals: flat pictures lying on floors and stuck to walls (blood, scorch marks, bullet
// holes, puddles). Some are placed in the level; play adds more (the dead bleed, shots
// pit the walls, explosions scorch the ground), up to a limit, oldest first out.
//
// The renderer draws them as part of the surface they're on, so they're lit like it and
// sprites in front cover them. Floor decals are found by map cell, wall decals by the
// face of a wall cell, so a surface without decals costs nothing extra.
// See docs/ENGINE.md#decals.

import { castRay } from './raycast.js';

/** Which face of a wall cell a ray hits: 0 west, 1 east, 2 north, 3 south. */
export const faceOf = (side, dx, dy) => (side === 0 ? (dx > 0 ? 0 : 1) : (dy > 0 ? 2 : 3));

// Decals made in play, kept at once per kind; the oldest of a kind goes first.
// Separate pools, so a long shotgun fight doesn't wipe the blood.
export const POOLS = { holes: 96, blood: 64, scorch: 24 };

export class Decals {
  constructor(level) {
    this.w = level.w;
    this.h = level.h;
    this.level = level;
    this.floor = new Map(); // cell index -> [decal], newest last
    this.wall = new Map(); // cell index * 4 + face -> [decal], newest last
    this.pools = {}; // made in play: pool name -> decals, oldest first
    this.count = 0;
  }

  /**
   * A decal lying on the floor, centred on (x, y), `size` cells across, turned `angle` radians.
   * `dynamic`: made in play: the name of its pool in POOLS (holes, blood, scorch), whose
   * oldest decal goes when the pool is full. Placed decals (false) stay.
   */
  addFloor(id, x, y, { size = 1, angle = 0, dynamic = false } = {}) {
    const d = { id, kind: 'floor', x, y, size, half: size / 2, cos: Math.cos(angle), sin: Math.sin(angle), cells: [] };
    // Every cell the turned square can touch.
    const r = d.half * Math.SQRT2;
    for (let cy = Math.max(0, Math.floor(y - r)); cy <= Math.min(this.h - 1, Math.floor(y + r)); cy++) {
      for (let cx = Math.max(0, Math.floor(x - r)); cx <= Math.min(this.w - 1, Math.floor(x + r)); cx++) {
        const ci = cy * this.w + cx;
        if (!this.floor.has(ci)) this.floor.set(ci, []);
        this.floor.get(ci).push(d);
        d.cells.push(ci);
      }
    }
    return this.track(d, dynamic);
  }

  /**
   * A decal on one face of a wall cell: `u` across the face (as the raycaster measures it,
   * 0..1), `v` down from the top of the wall (0..1), `size` in wall heights.
   */
  addWall(id, cellX, cellY, face, u, v, { size = 0.5, dynamic = false } = {}) {
    const key = (cellY * this.w + cellX) * 4 + face;
    const d = { id, kind: 'wall', key, u, v, size, half: size / 2 };
    if (!this.wall.has(key)) this.wall.set(key, []);
    this.wall.get(key).push(d);
    return this.track(d, dynamic);
  }

  /**
   * Stick a decal on the first wall within `reach` of (x, y) looking along `angle`.
   * `height`: 0 at the floor, 1 at the top of the wall. Doors move, so they get none.
   * Returns the decal, or null if there's no wall in reach.
   */
  onWall(id, x, y, angle, { reach = 1.5, height = 0.5, size = 0.5, dynamic = false } = {}) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const hit = castRay(this.level, x, y, dx, dy, reach);
    if (!hit || hit.door || hit.jamb || !this.level.inside(hit.cellX, hit.cellY)) return null;
    return this.addWall(id, hit.cellX, hit.cellY, faceOf(hit.side, dx, dy), hit.u, 1 - height, { size, dynamic });
  }

  track(d, dynamic) {
    this.count++;
    if (dynamic) {
      const pool = (this.pools[dynamic] ||= []);
      pool.push(d);
      if (pool.length > (POOLS[dynamic] ?? 64)) this.remove(pool.shift());
    }
    return d;
  }

  remove(d) {
    const drop = (map, key) => {
      const list = map.get(key);
      const i = list ? list.indexOf(d) : -1;
      if (i >= 0) list.splice(i, 1);
      if (list && !list.length) map.delete(key);
    };
    if (d.kind === 'floor') for (const ci of d.cells) drop(this.floor, ci);
    else drop(this.wall, d.key);
    this.count--;
  }

  /** Floor decals touching a cell, newest last; undefined if none. */
  floorAt(ci) { return this.floor.get(ci); }

  /** Wall decals on a face, newest last; undefined if none. */
  wallAt(cellIndex, face) { return this.wall.get(cellIndex * 4 + face); }
}

/**
 * Where a point on the floor falls in a floor decal's picture, as fractions 0..1,
 * or null if it's outside it.
 */
const UV = [0, 0]; // reused: floorUV runs per pixel
export function floorUV(d, fx, fy) {
  const rx = fx - d.x, ry = fy - d.y;
  const a = (rx * d.cos + ry * d.sin) / d.size + 0.5;
  const b = (-rx * d.sin + ry * d.cos) / d.size + 0.5;
  if (a < 0 || a >= 1 || b < 0 || b >= 1) return null;
  UV[0] = a; UV[1] = b;
  return UV;
}
