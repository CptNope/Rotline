// Things that live in the world: enemies, pickups, props, effects, projectiles
// and invisible editor markers. Each one knows how to update itself and which
// texture to show.

import { ENEMIES, PICKUPS, PROPS, rollDamage, voiceOf } from './defs.js';
import { lineOfSight } from '../engine/raycast.js';

/** Plays one animation state of an asset. */
export class Anim {
  constructor(id, state, fps = 8, loop = true) {
    this.set(id, state, fps, loop);
  }

  set(id, state, fps = 8, loop = true) {
    this.id = id;
    this.state = state;
    this.fps = fps;
    this.loop = loop;
    this.t = 0;
    return this;
  }

  frameIndex(assets) {
    const n = assets.frameCount(this.id, this.state);
    const f = Math.floor(this.t * this.fps);
    return this.loop ? f % n : Math.min(n - 1, f);
  }

  done(assets) {
    return !this.loop && this.t * this.fps >= assets.frameCount(this.id, this.state);
  }

  tex(assets) {
    return assets.frame(this.id, this.state, this.frameIndex(assets));
  }
}

let nextUid = 1;

/** Pickup art fills its whole canvas, so it's drawn at 3/4 size to sit at a believable scale. */
export const PICKUP_SCALE = 0.75;

export class Thing {
  constructor(spec) {
    this.uid = nextUid++;
    this.id = spec.id || null;
    this.type = spec.type;
    this.x = spec.x;
    this.y = spec.y;
    this.flags = spec.flags || [];
    this.radius = 0.25;
    this.blocks = false;
    this.removed = false;
    this.visible = true;
  }

  update() {}

  sprite() {
    return null;
  }
}

// ------------------------------------------------------------------ enemies
export class Enemy extends Thing {
  constructor(spec, assets) {
    super(spec);
    this.def = ENEMIES[spec.type] || ENEMIES.enm_shambler;
    this.voice = voiceOf(spec.type);
    // Level hooks: trigger ids fired when this enemy dies, or first drops below half health.
    this.onDeath = spec.onDeath || null;
    this.onHalf = spec.onHalf || null;
    this.speedMul = 1;
    this.cooldownMul = 1;
    this.hp = this.def.hp;
    this.radius = this.def.radius;
    this.blocks = true;
    this.mode = 'idle';
    this.awake = false;
    this.ambush = this.flags.includes('ambush');
    this.shielded = this.flags.includes('shielded'); // takes no damage until the `shield` action lifts it
    this.summonT = (this.def.summon?.every || 0) / 2;
    this.summoned = [];
    this.cooldown = 0.5 + Math.random();
    this.attackDone = false;
    this.lookTimer = Math.random() * 0.3;
    this.angle = ((spec.angle || 0) * Math.PI) / 180;
    this.anim = new Anim(this.type, this.idleState(assets), 4, true);
    this.assets = assets;
  }

  idleState(assets) {
    const states = assets.states(this.type);
    if (!this.shielded && this.def.coreState && states.includes(this.def.coreState)) return this.def.coreState;
    return states.includes(this.def.idle || 'idle') ? this.def.idle || 'idle' : states[0];
  }

  /** What it plays while hunting: its walk, or its idle (core, once exposed) if it never moves. */
  moveState() {
    return this.def.still ? this.idleState(this.assets) : this.def.walk || 'walk';
  }

  /** Lift or restore the shield (the `shield` trigger action). */
  setShield(on, world) {
    this.shielded = on;
    if (this.alive && this.mode !== 'attack') this.play(this.moveState(), 8, true);
    if (!on) world.sfx(`${this.voice}_pain`, this.x, this.y);
  }

  get alive() {
    return this.mode !== 'dead';
  }

  play(state, fps, loop) {
    const states = this.assets.states(this.type);
    if (!states.includes(state)) state = states[0];
    if (this.anim.state !== state || this.anim.id !== this.type || !loop) this.anim.set(this.type, state, fps, loop);
  }

  wake(world) {
    if (this.awake || !this.alive) return;
    this.awake = true;
    this.mode = 'chase';
    const ws = this.def.wakeState;
    if (ws && this.assets.states(this.type).includes(ws)) { this.mode = 'rise'; this.play(ws, 10, false); }
    else this.play(this.moveState(), 8 * Math.max(0.6, this.def.speed / 1.2), true);
    world.events.push({ type: 'wake', thing: this });
    world.sfx(`${this.voice}_wake`, this.x, this.y);
  }

  update(dt, world) {
    const { player, level, assets } = world;
    this.anim.t += dt;
    if (this.mode === 'dead') {
      if (this.anim.done(assets) && this.onDeathDone) { this.onDeathDone(); this.onDeathDone = null; }
      return;
    }
    this.cooldown -= dt;
    const dx = player.x - this.x, dy = player.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (!this.awake) {
      this.lookTimer -= dt;
      if (this.lookTimer <= 0) {
        this.lookTimer = 0.25;
        if (dist < 20 && !player.dead && lineOfSight(level, this.x, this.y, player.x, player.y)) this.wake(world);
      }
      return;
    }

    if (this.mode === 'rise') {
      if (this.anim.done(assets)) { this.mode = 'chase'; this.play(this.moveState(), 8, true); }
      return;
    }

    if (this.mode === 'pain') {
      if (this.anim.t > 0.18) { this.mode = 'chase'; this.play(this.moveState(), 8, true); }
      return;
    }

    if (this.mode === 'attack') {
      const atk = this.current;
      const n = assets.frameCount(this.type, atk.state);
      const hitFrame = Math.floor(n / 2);
      if (!this.attackDone && this.anim.frameIndex(assets) >= hitFrame) {
        this.attackDone = true;
        world.enemyAttack(this, atk);
      }
      if (this.anim.done(assets)) {
        this.mode = 'chase';
        this.play(this.moveState(), 8, true);
      }
      return;
    }

    // chase
    if (player.dead) { this.play(this.idleState(assets), 4, true); return; }
    const sees = lineOfSight(level, this.x, this.y, player.x, player.y);
    // Summoners grow new enemies from their body every few seconds, up to a limit alive at once.
    const sm = this.def.summon;
    if (sm) {
      this.summonT -= dt;
      this.summoned = this.summoned.filter((t) => t.alive);
      if (this.summonT <= 0 && this.summoned.length < sm.max) {
        this.summonT = sm.every;
        this.mode = 'attack';
        this.current = { type: 'summon', ...sm };
        this.attackDone = false;
        this.play(sm.state, 8, false);
        return;
      }
    }
    for (const atk of [this.def.attack, this.def.alt].filter(Boolean)) {
      if (this.cooldown <= 0 && dist <= atk.range && sees) {
        this.mode = 'attack';
        this.current = atk;
        this.attackDone = false;
        this.cooldown = atk.cooldown * this.cooldownMul * (0.8 + Math.random() * 0.4);
        this.play(atk.state, 10, false);
        return;
      }
    }
    if (this.def.still || this.def.speed <= 0) return;

    // Steering: straight at the player when visible, otherwise follow the flow field.
    let tx = dx, ty = dy;
    if (!sees) {
      const step = world.flowStep(this.x, this.y);
      if (step) { tx = step.x - this.x; ty = step.y - this.y; }
    }
    if (this.def.keepAway && sees && dist < this.def.keepAway) { tx = -tx; ty = -ty; }
    if (this.def.keepAway && sees && Math.abs(dist - this.def.keepAway) < 0.7) return;
    const len = Math.hypot(tx, ty) || 1;
    const sp = this.def.speed * this.speedMul * dt;
    world.moveThing(this, (tx / len) * sp, (ty / len) * sp);
  }

  damage(amount, world, { explosive = false } = {}) {
    if (!this.alive) return;
    if (this.shielded) {
      this.wake(world);
      world.sfx('impact', this.x, this.y);
      if (world.time - (this.shieldNote ?? -9) > 4) { this.shieldNote = world.time; world.message('Its armour turns the shot aside.', 1.5); }
      return;
    }
    if (this.def.frontArmor && !explosive) amount *= this.def.frontArmor;
    this.hp -= amount;
    world.events.push({ type: 'hit', thing: this, amount });
    world.sfx('flesh_hit', this.x, this.y);
    if (this.hp <= 0) { this.die(world, explosive || this.hp < -30); return; }
    if (!this.halved && this.hp <= this.def.hp / 2) {
      this.halved = true;
      if (this.onHalf) world.triggers.fire(this.onHalf);
    }
    const rage = this.def.enrage;
    if (rage && !this.enraged && this.hp <= this.def.hp * rage.at) {
      this.enraged = true;
      this.speedMul = rage.speed;
      this.cooldownMul = rage.cooldown;
      this.cooldown = 0;
      world.sfx(`${this.voice}_wake`, this.x, this.y);
      world.events.push({ type: 'enrage', thing: this });
    }
    this.wake(world);
    if (this.mode !== 'attack' && this.mode !== 'rise' && this.assets.states(this.type).includes('pain') && Math.random() < (this.def.boss ? 0.05 : 0.35)) {
      this.mode = 'pain';
      this.play('pain', 10, false);
      world.sfx(`${this.voice}_pain`, this.x, this.y);
    }
  }

  die(world, overkill) {
    this.mode = 'dead';
    this.blocks = false;
    world.kills++;
    const humanoid = this.type.startsWith('enm_') && !['enm_dog', 'enm_crawler', 'enm_bloater'].includes(this.type);
    world.sfx(overkill && humanoid ? 'gib' : `${this.voice}_die`, this.x, this.y);
    if (!this.def.bloodless) world.bleed(this, { gib: overkill && humanoid });
    if (overkill && humanoid) {
      this.type = 'enm_gib';
      this.anim.set('enm_gib', 'gib', 12, false);
    } else if (this.assets.states(this.type).includes(this.def.dieState || 'die')) {
      this.play(this.def.dieState || 'die', 10, false);
    } else {
      // No death frames for this type (yet): burst into gore instead of standing there.
      world.spawnEffect('fx_gibs', this.x, this.y, { z: 0.3 });
      this.removed = true;
    }
    const od = this.def.onDeath;
    if (od?.burst) world.explode(this.x, this.y, od.burst.damage, od.burst.radius, { fx: od.burst.fx, acid: true, source: this });
    if (od?.cloud) world.spawnEffect(od.cloud.fx, this.x, this.y, { loopFor: od.cloud.seconds, hurt: { damage: od.cloud.damage, radius: od.cloud.radius, toxic: true } });
    if (this.def.drop) world.spawnPickup(this.def.drop, this.x, this.y);
    if (this.onDeath) world.triggers.fire(this.onDeath);
  }

  sprite(world) {
    const { assets } = world;
    let tex = this.anim.tex(assets);
    if (tex.placeholder && this.type !== 'enm_gib') {
      const idle = assets.frame(this.type, this.idleState(assets), 0);
      if (!idle.placeholder) tex = idle;
    }
    return { x: this.x, y: this.y, tex };
  }
}

// ------------------------------------------------------------------ pickups
export class Pickup extends Thing {
  constructor(spec) {
    super(spec);
    this.def = PICKUPS[spec.type] || {};
  }

  update(dt, world) {
    const p = world.player;
    if (!p.dead && Math.hypot(p.x - this.x, p.y - this.y) < 0.6 && world.tryPickup(this)) this.removed = true;
  }

  sprite(world) {
    return { x: this.x, y: this.y, tex: world.assets.frame(this.type), scale: PICKUP_SCALE };
  }
}

// ------------------------------------------------------------------ props
export class Prop extends Thing {
  constructor(spec, assets) {
    super(spec);
    const a = assets.asset(spec.type);
    this.blocks = Boolean(a.tags?.blocks) && !spec.type.startsWith('dcl_');
    this.radius = Math.min(0.45, (a.canvas[0] / 64) * 0.35);
    this.def = PROPS[spec.type] || null;
    this.hp = this.def?.hp ?? Infinity;
    this.offset = Math.random() * 10;
  }

  get shootable() {
    return this.hp !== Infinity;
  }

  damage(amount, world) {
    if (!this.shootable || this.removed) return;
    this.hp -= amount;
    if (this.hp <= 0) {
      this.removed = true;
      const ex = this.def.explode;
      if (ex) world.explode(this.x, this.y, ex.damage, ex.radius, { fx: 'fx_explosion', source: this });
    }
  }

  sprite(world) {
    return { x: this.x, y: this.y, tex: world.assets.animated(this.type, world.time + this.offset, 6) };
  }
}

// ------------------------------------------------------------------ effects
export class Effect extends Thing {
  /**
   * @param {object} opts  fps, z (height), loopFor (seconds to loop before ending),
   *                       hurt ({damage, radius, toxic, every}), fullbright
   */
  constructor(type, x, y, assets, opts = {}) {
    super({ type, x, y });
    this.opts = opts;
    this.z = opts.z ?? 0.35;
    this.anim = new Anim(type, null, opts.fps || 14, Boolean(opts.loopFor));
    this.life = opts.loopFor || 0;
    this.hurtTimer = 0;
    this.assets = assets;
  }

  update(dt, world) {
    this.anim.t += dt;
    if (this.opts.hurt) {
      this.hurtTimer -= dt;
      if (this.hurtTimer <= 0) {
        this.hurtTimer = this.opts.hurt.every || 0.5;
        world.areaHurt(this.x, this.y, this.opts.hurt);
      }
    }
    if (this.opts.loopFor) {
      this.life -= dt;
      if (this.life <= 0) this.removed = true;
    } else if (this.anim.done(world.assets)) {
      this.removed = true;
    }
  }

  sprite(world) {
    const t = this.anim.tex(world.assets);
    return { x: this.x, y: this.y, z: Math.max(0, this.z - (t.h / 64) / 2), tex: t, fullbright: this.opts.fullbright };
  }
}

// ------------------------------------------------------------------ projectiles
export class Projectile extends Thing {
  /**
   * @param {object} p  fx, x, y, dx, dy (unit), speed, damage, owner ('player'|'enemy'),
   *                    hitFx, explode ({damage, radius}), fuse, friction, fire
   */
  constructor(p, assets) {
    super({ type: p.fx, x: p.x, y: p.y });
    Object.assign(this, p);
    this.anim = new Anim(p.fx, null, 12, true);
    this.assets = assets;
    this.age = 0;
  }

  update(dt, world) {
    this.age += dt;
    this.anim.t += dt;
    if (this.friction) this.speed = Math.max(0, this.speed - this.friction * dt);
    const nx = this.x + this.dx * this.speed * dt;
    const ny = this.y + this.dy * this.speed * dt;
    if (this.fuse != null) {
      // Thrown bombs bounce off walls and go off when the fuse runs out.
      if (world.level.blocks(Math.floor(nx), Math.floor(this.y))) this.dx = -this.dx * 0.5;
      else this.x = nx;
      if (world.level.blocks(Math.floor(this.x), Math.floor(ny))) this.dy = -this.dy * 0.5;
      else this.y = ny;
      if (this.age >= this.fuse) this.impact(world);
      return;
    }
    if (world.level.blocks(Math.floor(nx), Math.floor(ny))) { this.impact(world); return; }
    this.x = nx;
    this.y = ny;
    if (this.owner === 'enemy') {
      const p = world.player;
      if (!p.dead && Math.hypot(p.x - this.x, p.y - this.y) < 0.4) {
        p.damage(rollDamage(this.damage), world, this.source);
        this.impact(world);
      }
    } else {
      for (const t of world.things) {
        if (t instanceof Enemy && t.alive && Math.hypot(t.x - this.x, t.y - this.y) < t.radius + 0.1) {
          t.damage(rollDamage(this.damage), world);
          this.impact(world);
          return;
        }
      }
    }
    if (this.age > 6) this.removed = true;
  }

  impact(world) {
    if (this.removed) return;
    this.removed = true;
    if (this.explode) world.explode(this.x, this.y, this.explode.damage, this.explode.radius, { fx: 'fx_explosion', source: this });
    if (this.hitFx) {
      world.sfx(this.fire ? 'fire' : 'acid', this.x, this.y);
      const hurt = this.fire ? { damage: 6, radius: 0.9, every: 0.4 } : null;
      world.spawnEffect(this.hitFx, this.x, this.y, this.fire ? { loopFor: this.fire, hurt, fullbright: true } : {});
    }
  }

  sprite(world) {
    const t = this.anim.tex(world.assets);
    return { x: this.x, y: this.y, z: Math.max(0, 0.4 - (t.h / 64) / 2), tex: t, fullbright: true };
  }
}

// ------------------------------------------------------------------ markers
export class Marker extends Thing {
  constructor(spec) {
    super(spec);
    this.visible = false;
  }
}

export function createThing(spec, assets) {
  const t = spec.type;
  if (t.startsWith('enm_') || t.startsWith('bos_')) return new Enemy(spec, assets);
  if (t.startsWith('pkp_') || t.startsWith('wpk_')) return new Pickup(spec);
  if (t.startsWith('prp_')) return new Prop(spec, assets);
  if (t.startsWith('dcl_')) return new Marker(spec); // World turns decals into Decals; this is a fallback
  if (t.startsWith('fx_')) return new Effect(t, spec.x, spec.y, assets, { loopFor: 1e9 });
  return new Marker(spec);
}
