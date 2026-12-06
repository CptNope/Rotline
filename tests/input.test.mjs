import assert from 'node:assert/strict';
import { test } from 'node:test';

// Input listens on window and document; give it inert ones under Node.
globalThis.addEventListener ??= () => {};
globalThis.document ??= { addEventListener() {} };
const { Input, PAD, stickAxis } = await import('../src/engine/input.js');
const { stickVector } = await import('../src/ui/touch.js');

const target = { addEventListener() {} };
const fakePad = (axes = [0, 0, 0, 0], pressed = []) => ({
  connected: true, mapping: 'standard', axes,
  buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i), value: pressed.includes(i) ? 1 : 0 })),
});
const withPad = (pad, fn) => {
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [pad] }, configurable: true });
  try { fn(); } finally { if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator; }
};

test('stick axes: a dead zone, then the full range', () => {
  assert.equal(stickAxis(0.1), 0);
  assert.equal(stickAxis(-0.17), 0);
  assert.equal(stickAxis(1), 1);
  assert.equal(stickAxis(-1), -1);
  assert.ok(stickAxis(0.6) > 0 && stickAxis(0.6) < 0.6, 'rescaled past the dead zone');
  assert.ok(stickAxis(0.6, 2) < stickAxis(0.6), 'the look curve is gentler near the centre');
});

test('touch stick: full speed at the rim, nothing in the middle, never more than 1', () => {
  assert.deepEqual(stickVector(2, 2, 56), { x: 0, y: 0 });
  const v = stickVector(0, -56, 56);
  assert.ok(Math.abs(v.y + 1) < 1e-9 && Math.abs(v.x) < 1e-9);
  const far = stickVector(300, 400, 56);
  assert.ok(Math.abs(Math.hypot(far.x, far.y) - 1) < 1e-9);
});

test('a gamepad moves, turns, fires and presses buttons once', () => {
  const input = new Input(target);
  withPad(fakePad([0, -1, 1, 0], [PAD.rt, PAD.a]), () => input.poll());
  assert.equal(input.device, 'pad');
  assert.ok(input.direct, 'a pad plays without grabbing the mouse');
  let s = input.snapshot();
  assert.equal(s.forward, 1);
  assert.ok(s.turn > 1, 'full right stick turns faster than the arrow keys');
  assert.ok(s.fire && s.firePressed && s.use);
  // Still held on the next poll: not pressed again.
  withPad(fakePad([0, -1, 1, 0], [PAD.rt, PAD.a]), () => input.poll());
  s = input.snapshot();
  assert.ok(s.fire);
  assert.ok(!s.firePressed && !s.use);
  assert.deepEqual(input.takePadEvents().filter((b) => b === PAD.a), [PAD.a], 'menus see A once');
});

test('the left stick steps through menus like a d-pad', () => {
  const input = new Input(target);
  withPad(fakePad([0, 0.9, 0, 0]), () => input.poll());
  withPad(fakePad([0, 0.95, 0, 0]), () => input.poll());
  withPad(fakePad([0, 0, 0, 0]), () => input.poll());
  withPad(fakePad([0, 0.9, 0, 0]), () => input.poll());
  assert.deepEqual(input.takePadEvents(), [PAD.down, PAD.down]);
});

test('touch adds to the keyboard and is cleared each tick', () => {
  const input = new Input(target);
  input.down.add('KeyW');
  input.touch.moveY = -1;
  input.touch.moveX = 0.5;
  input.touch.lookX = 10;
  input.touch.pressed.add('next');
  const s = input.snapshot();
  assert.equal(s.forward, 1, 'clamped, not doubled');
  assert.equal(s.strafe, 0.5);
  assert.ok(s.mouseX > 10);
  assert.equal(s.nextWeapon, 1);
  const t = input.snapshot();
  assert.equal(t.mouseX, 0);
  assert.equal(t.nextWeapon, 0);
  assert.equal(t.strafe, 0.5, 'the stick stays where the thumb is');
});
