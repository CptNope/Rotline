// Seeded randomness for the Scavenge generator: the same seed always gives the same floor.

/** 32-bit hash of a string (FNV-1a with a final avalanche). */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}

/** A random number generator (mulberry32) with the helpers the generator uses. */
export class Rng {
  constructor(seed) {
    this.s = typeof seed === 'string' ? hash(seed) : seed >>> 0;
  }

  /** 0 <= n < 1 */
  next() {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [lo, hi], both included. */
  int(lo, hi) {
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  chance(p) {
    return this.next() < p;
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  /** A key of `weights` ({ id: weight }), or an item of a list of { weight }, chosen by weight. */
  weighted(weights) {
    const entries = Array.isArray(weights) ? weights.map((w) => [w, w.weight ?? 1]) : Object.entries(weights);
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let r = this.next() * total;
    for (const [k, w] of entries) if ((r -= w) < 0) return k;
    return entries[entries.length - 1][0];
  }

  shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
}

const SEED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I

/** A new six-character run seed, easy to read out and type in (K7Q2M9). */
export function newSeed(random = Math.random) {
  let s = '';
  for (let i = 0; i < 6; i++) s += SEED_CHARS[Math.floor(random() * SEED_CHARS.length)];
  return s;
}

/** A seed typed by a player, tidied: upper case, letters and digits only, at most 12. Empty if nothing is left. */
export function cleanSeed(text) {
  return String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
}
