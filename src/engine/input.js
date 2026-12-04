// Keyboard and mouse. Produces one snapshot per simulation tick.

const BIND = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA'],
  right: ['KeyD'],
  turnLeft: ['ArrowLeft', 'KeyQ'],
  turnRight: ['ArrowRight'],
  lookUp: ['PageUp'],
  lookDown: ['PageDown'],
  lookCenter: ['Home', 'KeyC'],
  fire: ['ControlLeft', 'ControlRight'],
  use: ['KeyE', 'Space'],
  reload: ['KeyR'],
  walk: ['ShiftLeft', 'ShiftRight'],
  map: ['Tab'],
  enter: ['Enter'],
  video: ['KeyV'],
};

export class Input {
  constructor(target) {
    this.down = new Set();
    this.pressed = new Set();
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDown = false;
    this.mousePressed = false;
    this.wheel = 0;
    this.locked = false;
    this.target = target;
    this.sensitivity = 1; // mouse look multiplier (Settings)

    addEventListener('keydown', (e) => {
      // Only while playing: in the menus these keys move focus, press buttons and move sliders.
      if (this.locked && (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault();
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    addEventListener('keyup', (e) => this.down.delete(e.code));
    addEventListener('blur', () => this.down.clear());
    target.addEventListener('mousedown', (e) => {
      if (e.button === 0) { this.mouseDown = true; this.mousePressed = true; }
    });
    addEventListener('mouseup', (e) => { if (e.button === 0) this.mouseDown = false; });
    addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.mouseX += e.movementX;
      this.mouseY += e.movementY;
    });
    target.addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === target; });
  }

  lock() {
    if (!this.locked) this.target.requestPointerLock?.();
  }

  is(name) {
    return BIND[name].some((c) => this.down.has(c));
  }

  was(name) {
    return BIND[name].some((c) => this.pressed.has(c));
  }

  /** Read and clear one tick's worth of input. */
  snapshot() {
    let slot = 0;
    for (let i = 1; i <= 8; i++) if (this.pressed.has(`Digit${i}`)) slot = i;
    const s = {
      forward: (this.is('forward') ? 1 : 0) - (this.is('back') ? 1 : 0),
      strafe: (this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0),
      turn: (this.is('turnRight') ? 1 : 0) - (this.is('turnLeft') ? 1 : 0),
      mouseX: this.mouseX * this.sensitivity,
      mouseY: this.mouseY * this.sensitivity,
      look: (this.is('lookUp') ? 1 : 0) - (this.is('lookDown') ? 1 : 0),
      lookCenter: this.was('lookCenter'),
      fire: this.is('fire') || this.mouseDown,
      firePressed: this.was('fire') || this.mousePressed,
      use: this.was('use'),
      reload: this.was('reload'),
      walk: this.is('walk'),
      map: this.was('map'),
      enter: this.was('enter'),
      weaponSlot: slot,
      nextWeapon: this.wheel,
    };
    this.pressed.clear();
    this.mouseX = 0;
    this.mouseY = 0;
    this.mousePressed = false;
    this.wheel = 0;
    return s;
  }
}
