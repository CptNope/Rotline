import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TICK } from '../src/config.js';
import { Renderer } from '../src/engine/renderer.js';
import { validateLevel } from '../src/engine/validate.js';
import { Hud } from '../src/game/hud.js';
import { World } from '../src/game/world.js';
import { manifest, miniLevel, NO_INPUT, placeholderAssets, seeded } from './helpers.mjs';

const ROWS = ['##########', '#........#', '#........#', '##########'];
const ids = new Set(manifest.assets.map((a) => a.id));

function world(extra = {}, floorRows = null) {
  const json = miniLevel(ROWS, extra);
  if (floorRows) json.floors = { legend: { '.': 'flr_conc', '#': 'flr_conc', w: 'flr_water', a: 'flr_acid' }, rows: floorRows };
  json.things = [{ type: 'ed_player_start', x: 1.5, y: 1.5, angle: 0 }, ...(extra.things || [])];
  return new World(placeholderAssets(), json, { rand: seeded(2) });
}
const walk = (w, sec) => { for (let i = 0; i < sec / TICK; i++) w.update(TICK, { ...NO_INPUT, forward: 1 }); };

test('water slows the player and splashes; acid burns', () => {
  const dry = world();
  walk(dry, 1);
  const wet = world({}, ['##########', '#wwwwwwww#', '#wwwwwwww#', '##########']);
  const heard = [];
  for (let i = 0; i < 1 / TICK; i++) { wet.update(TICK, { ...NO_INPUT, forward: 1 }); heard.push(...wet.events.filter((e) => e.type === 'sound').map((e) => e.id)); }
  assert.ok(wet.player.x - 1.5 < (dry.player.x - 1.5) * 0.8, 'wading is slower');
  assert.ok(heard.includes('splash'));
  const acid = world({}, ['##########', '#aaaaaaaa#', '#aaaaaaaa#', '##########']);
  const hp = acid.player.health;
  for (let i = 0; i < 1.1 / TICK; i++) acid.update(TICK, NO_INPUT);
  assert.ok(acid.player.health < hp, 'acid hurts even standing still');
});

test('the floor action changes floors, and the renderer picks it up', () => {
  const w = world({ triggers: [{ id: 'drain', rect: [1, 1, 1, 1], actions: [{ do: 'floor', area: [2, 1, 4, 2], id: 'flr_water' }] }] });
  const r = new Renderer();
  r.render(w);
  w.update(TICK, NO_INPUT);
  assert.equal(w.level.floorAt(3.5, 1.5), 'flr_water');
  r.render(w); // must re-index without throwing
  assert.equal(r.flatIds.includes('flr_water'), true);
});

test('onHalf and onDeath fire triggers; the Abomination enrages below half health', () => {
  const w = world({
    things: [{ type: 'bos_abomination', x: 7.5, y: 2.0, onHalf: 'half', onDeath: 'dead' }],
    triggers: [
      { id: 'half', actions: [{ do: 'message', text: 'HALF' }] },
      { id: 'dead', actions: [{ do: 'message', text: 'DEAD' }] },
    ],
  });
  const boss = w.things.find((t) => t.type === 'bos_abomination');
  boss.damage(boss.def.hp * 0.55, w);
  assert.ok(w.messages.some((m) => m.text === 'HALF'));
  assert.ok(boss.enraged && boss.speedMul > 1 && boss.cooldownMul < 1);
  boss.damage(boss.def.hp, w);
  assert.ok(w.messages.some((m) => m.text === 'DEAD'));
});

test('an awake boss gets a health bar on the HUD', () => {
  const w = world({ things: [{ type: 'bos_abomination', x: 7.5, y: 2.0 }] });
  const boss = w.things.find((t) => t.type === 'bos_abomination');
  const r = new Renderer(), hud = new Hud();
  const barPixels = () => { r.render(w); hud.draw(r, w, 0); let n = 0; for (let y = 168; y < 177; y++) for (let x = 102; x < 282; x++) if (r.buf[y * 384 + x]) n++; return n; };
  const before = barPixels();
  boss.wake(w);
  assert.ok(barPixels() > before + 500, 'bar drawn once the boss is awake');
});

test('level checks catch bad hooks and floor actions', () => {
  const json = miniLevel(ROWS, {
    things: [{ type: 'ed_player_start', x: 1.5, y: 1.5 }, { type: 'enm_shambler', x: 5.5, y: 1.5, onDeath: 'nope' }],
    triggers: [{ id: 't', rect: [1, 1, 1, 1], actions: [{ do: 'floor', area: [1, 1, 1, 1], id: 'tex_z0_conc_a' }, { do: 'end' }] }],
  });
  const msgs = validateLevel(json, ids).map((p) => p.message).join('\n');
  assert.match(msgs, /onDeath names no trigger "nope"/);
  assert.match(msgs, /"floor" needs a floor ID/);
});

test('requires.fired: a trigger waits for others in any order, reporting progress', () => {
  const w = world({
    triggers: [
      { id: 'a', use: [0, 1], actions: [{ do: 'trigger', target: 'gate' }] },
      { id: 'b', use: [9, 1], actions: [{ do: 'trigger', target: 'gate' }] },
      { id: 'gate', requires: { fired: ['a', 'b'], progress: 'Breakers on: {n} of {total}' }, actions: [{ do: 'message', text: 'OPEN' }] },
    ],
  });
  w.triggers.fire('b');
  w.update(TICK, NO_INPUT);
  assert.ok(w.messages.some((m) => m.text === 'Breakers on: 1 of 2'));
  assert.ok(!w.messages.some((m) => m.text === 'OPEN'));
  w.triggers.fire('a');
  w.update(TICK, NO_INPUT);
  assert.ok(w.messages.some((m) => m.text === 'OPEN'));
});

test('the wake action wakes one enemy by id', () => {
  const w = world({
    things: [{ id: 'boss', type: 'bos_warden', x: 7.5, y: 2.0, flags: ['ambush'] }, { type: 'enm_shambler', x: 5.5, y: 2.0 }],
    triggers: [{ id: 'reveal', rect: [1, 1, 1, 1], actions: [{ do: 'wake', target: 'boss' }] }],
  });
  const [boss, other] = [w.things.find((t) => t.id === 'boss'), w.things.find((t) => t.type === 'enm_shambler')];
  other.lookTimer = boss.lookTimer = 1e9; // no waking by sight during the test
  w.update(TICK, NO_INPUT);
  assert.ok(boss.awake);
  assert.ok(!other.awake, 'only the named enemy wakes');
  const bad = miniLevel(ROWS, { things: [{ type: 'ed_player_start', x: 1.5, y: 1.5 }], triggers: [{ id: 't', rect: [1, 1, 1, 1], actions: [{ do: 'wake', target: 'ghost' }, { do: 'end' }] }] });
  assert.match(validateLevel(bad, ids).map((p) => p.message).join('\n'), /"wake" needs the id of an enemy/);
});

test('the Hive Heart: shielded until lifted, then shows its core, summons crawlers, and tendrils rise and burst', () => {
  const w = world({
    things: [{ id: 'heart', type: 'bos_hiveheart', x: 7.0, y: 1.5, flags: ['shielded'] }, { type: 'bos_tendril', x: 4.5, y: 2.5 }],
    triggers: [{ id: 'open', actions: [{ do: 'shield', target: 'heart', on: false }] }],
  });
  const heart = w.things.find((t) => t.id === 'heart');
  const tendril = w.things.find((t) => t.type === 'bos_tendril');
  tendril.wake(w);
  assert.equal(tendril.mode, w.assets.states('bos_tendril').includes('rise') ? 'rise' : 'chase');
  heart.damage(500, w);
  assert.equal(heart.hp, heart.def.hp, 'armour takes no damage');
  assert.ok(heart.awake);
  w.triggers.fire('open');
  w.update(TICK, NO_INPUT);
  assert.equal(heart.shielded, false);
  if (w.assets.states('bos_hiveheart').includes('core')) assert.equal(heart.idleState(w.assets), 'core');
  heart.damage(100, w);
  assert.equal(heart.hp, heart.def.hp - 100);
  const before = w.things.length;
  for (let i = 0; i < 12 / TICK; i++) w.update(TICK, NO_INPUT);
  const crawlers = w.things.filter((t) => t.type === 'enm_crawler');
  assert.ok(crawlers.length >= 1 && crawlers.length <= 3, `summoned ${crawlers.length}`);
  assert.ok(w.things.length > before);
  tendril.damage(999, w);
  if (!w.assets.states('bos_tendril').includes('die')) assert.ok(tendril.removed, 'no death frames: it bursts instead of standing there');
});
