// RUST RUMBLE — moves: punches, kicks, blocks, dashes, specials and repairs.
// Every move has a visible range, a strike moment, and a distinct hit spark.
// Landing hits builds scrap; a full meter buys ONE comeback special or a repair.

export const SCRAP_PER_HIT = 14;
export const SCRAP_PER_BLOCKED_HIT = 6;
export const SCRAP_PER_CRATE = 25;
export const SCRAP_MAX = 100;
export const REPAIR_HEAL = 30;
export const REPAIR_TIME = 0.8;

const GRAVITY = 2600;

/** Can this fighter start a new move right now? */
export function canAct(f) {
  return f.state === 'idle' || f.state === 'walk' || f.state === 'jump' || f.state === 'block';
}

export function startPunch(f) {
  if (!canAct(f)) return false;
  f.state = 'punch';
  f.stateT = 0;
  f.struck = false;
  f.vx = 0;
  return true;
}

export function startKick(f) {
  if (!canAct(f)) return false;
  f.state = 'kick';
  f.stateT = 0;
  f.struck = false;
  f.vx = 0;
  return true;
}

export function startBlock(f, on) {
  if (on) {
    if (!canAct(f)) return;
    f.state = 'block';
    f.stateT = 0;
    f.blocking = true;
    f.vx = 0;
  } else if (f.state === 'block') {
    f.state = 'idle';
    f.stateT = 0;
    f.blocking = false;
  }
}

export function startJump(f) {
  if (!f.onGround || !canAct(f)) return false;
  f.vy = -f.def.jumpVel;
  f.onGround = false;
  f.state = 'jump';
  f.stateT = 0;
  return true;
}

export function startDash(f, dir) {
  if (!canAct(f) || !f.onGround) return false;
  f.state = 'dash';
  f.stateT = 0;
  f.vx = dir * f.def.speed * 2.4;
  return true;
}

/** Spend a full scrap meter on the fighter's comeback special. */
export function startSpecial(f) {
  if (f.scrap < SCRAP_MAX || !canAct(f)) return false;
  f.scrap = 0;
  f.state = 'special';
  f.stateT = 0;
  f.specialHits = 0;
  f.struck = false;
  f.vx = 0;
  return true;
}

/** Spend a full scrap meter to repair a chunk of health. */
export function startRepair(f) {
  if (f.scrap < SCRAP_MAX || !canAct(f) || f.hp >= f.maxHp) return false;
  f.scrap = 0;
  f.state = 'repair';
  f.stateT = 0;
  f.vx = 0;
  return true;
}

/** Horizontal gap between the fighters' facing edges. */
function gap(a, b) {
  const aEdge = a.x + (a.facing > 0 ? a.width / 2 : -a.width / 2);
  const bEdge = b.x + (b.facing > 0 ? -b.width / 2 : b.width / 2);
  return (bEdge - aEdge) * a.facing;
}

/** True when the defender stands inside the attacker's reach for this move. */
export function inRange(att, def, range) {
  if (Math.abs(att.y - def.y) > 90) return false;
  return gap(att, def) < range && gap(att, def) > -att.width * 0.4;
}

export function addScrap(f, amount) {
  f.scrap = Math.min(SCRAP_MAX, f.scrap + amount);
}

/**
 * Land one hit: damage (halved through a block), knockback, scrap for the
 * attacker, a hit spark, hit-stop freeze frames and screen shake.
 */
export function applyHit(att, def, world, damage, opts = {}) {
  const blocked = def.blocking && def.state === 'block' && def.facing === -att.facing;
  const dealt = blocked ? Math.ceil(damage / 3) : damage;
  def.hp = Math.max(0, def.hp - dealt);
  def.hitFlash = 0.16;
  def.state = 'hit';
  def.stateT = 0;
  def.struck = false;
  def.vx = att.facing * (opts.knockback ?? 260);
  if (def.onGround) def.vy = -(opts.pop ?? 0);
  addScrap(att, blocked ? SCRAP_PER_BLOCKED_HIT : SCRAP_PER_HIT);
  const hx = def.x - def.facing * def.width * 0.3;
  const hy = def.y - def.height * 0.62;
  world.sparks.push({
    x: hx, y: hy, life: 0.22, maxLife: 0.22,
    kind: blocked ? 'block' : 'hit', damage: dealt,
  });
  for (let i = 0; i < 10; i += 1) {
    const a = world.rng() * Math.PI * 2;
    const sp = 120 + world.rng() * 320;
    world.particles.push({
      x: hx, y: hy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
      life: 0.35 + world.rng() * 0.25, maxLife: 0.6, size: 2 + world.rng() * 4,
      color: blocked ? '#9fd8ff' : '#ffd94d', grav: 500, shape: 'spark',
    });
  }
  world.hitStop = Math.max(world.hitStop, opts.hitStop ?? (blocked ? 0.05 : 0.09));
  world.shake = Math.max(world.shake, blocked ? 4 : 9);
  world.sfx.hit(blocked);
  if (def.hp <= 0) world.onKnockout(att, def);
}

/** The strike moment of a punch or kick: test the range arc, smash crates too. */
export function resolveStrike(att, def, world, move) {
  const range = move === 'punch' ? att.def.punchRange : att.def.kickRange;
  const damage = move === 'punch' ? att.def.punchDamage : att.def.kickDamage;
  world.arcs.push({
    x: att.x, y: att.y - att.height * 0.6, range, facing: att.facing,
    life: 0.18, maxLife: 0.18, color: att.def.accent,
  });
  let hitSomething = false;
  if (inRange(att, def, range)) {
    // Kicks land heavier: a longer hit-stop freeze so the impact reads.
    applyHit(att, def, world, damage, { knockback: move === 'kick' ? 380 : 260, pop: move === 'kick' ? 120 : 0, hitStop: move === 'kick' ? 0.12 : 0.09 });
    hitSomething = true;
  }
  for (const crate of world.crates) {
    if (crate.smashed || crate.y < 0) continue;
    const dx = Math.abs(crate.x - att.x);
    const dy = Math.abs(crate.y - att.y);
    if (dx < range + 30 && dy < 130) {
      smashCrate(world, crate, att);
      hitSomething = true;
    }
  }
  if (!hitSomething) world.sfx.whiff();
}

/** A crate bursts into scrap: the smasher gains a big chunk of meter. */
export function smashCrate(world, crate, byFighter) {
  crate.smashed = true;
  addScrap(byFighter, SCRAP_PER_CRATE);
  for (let i = 0; i < 16; i += 1) {
    const a = world.rng() * Math.PI * 2;
    const sp = 80 + world.rng() * 260;
    world.particles.push({
      x: crate.x, y: crate.y - 20, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
      life: 0.5 + world.rng() * 0.3, maxLife: 0.8, size: 3 + world.rng() * 5,
      color: i % 3 === 0 ? '#ffb347' : '#8a5a2b', grav: 700, shape: 'debris',
    });
  }
  world.shake = Math.max(world.shake, 6);
  world.sfx.smash();
}

/** BOLT's Overdrive: a flurry of rapid punches. ANVIL's Slamquake: a ground shockwave. */
export function updateSpecial(f, foe, world, dt) {
  if (f.def.name === 'BOLT') {
    // A flurry punch every 0.12 s while the special lasts 1.1 s.
    const beat = Math.floor(f.stateT / 0.12);
    if (beat > f.specialHits && beat <= 8) {
      f.specialHits = beat;
      world.arcs.push({
        x: f.x, y: f.y - f.height * 0.6, range: f.def.punchRange + 20,
        facing: f.facing, life: 0.14, maxLife: 0.14, color: '#8fe6ff',
      });
      if (inRange(f, foe, f.def.punchRange + 20)) applyHit(f, foe, world, 4, { knockback: 150 });
      else world.sfx.whiff();
      f.x += f.facing * 14;
    }
    if (f.stateT >= 1.1) { f.state = 'idle'; f.stateT = 0; }
  } else {
    // Slamquake: one ground slam at 0.25 s, then a shockwave that races along the floor.
    if (!f.struck && f.stateT >= 0.25) {
      f.struck = true;
      world.shake = 16;
      world.shockwaves.push({ x: f.x, r: 40, maxR: 900, speed: 1400, owner: f });
      world.sfx.slam();
      for (let i = 0; i < 22; i += 1) {
        const a = -Math.PI * (world.rng() * 0.9 + 0.05);
        const sp = 150 + world.rng() * 380;
        world.particles.push({
          x: f.x + (world.rng() - 0.5) * 90, y: f.y, vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp, life: 0.5 + world.rng() * 0.3, maxLife: 0.8,
          size: 3 + world.rng() * 5, color: '#c9a06a', grav: 900, shape: 'dust',
        });
      }
    }
    if (f.stateT >= 0.7) { f.state = 'idle'; f.stateT = 0; }
  }
}

/** Per-frame fighter update: movement, gravity, state timers, strike timing. */
export function updateFighter(f, foe, world, dt, input) {
  f.hitFlash = Math.max(0, f.hitFlash - dt);
  f.displayHp += (f.hp - f.displayHp) * Math.min(1, dt * 6);
  if (Math.abs(f.hp - f.displayHp) < 0.3) f.displayHp = f.hp;
  const busy = f.state === 'punch' || f.state === 'kick' || f.state === 'hit' ||
    f.state === 'special' || f.state === 'repair' || f.state === 'dash';
  if (!busy) f.facing = foe.x > f.x ? 1 : -1;

  if (f.state === 'ko' || f.state === 'win') {
    // Down or celebrating: no input, no moves, just the floor.
    f.stateT += dt;
  } else if (f.state === 'punch' || f.state === 'kick') {
    const dur = f.state === 'punch' ? f.def.punchTime : f.def.kickTime;
    const strikeAt = dur * 0.45;
    f.stateT += dt;
    if (!f.struck && f.stateT >= strikeAt) {
      f.struck = true;
      resolveStrike(f, foe, world, f.state);
    }
    if (f.stateT >= dur) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'special') {
    f.stateT += dt;
    updateSpecial(f, foe, world, dt);
  } else if (f.state === 'repair') {
    f.stateT += dt;
    if (f.stateT >= REPAIR_TIME) {
      f.hp = Math.min(f.maxHp, f.hp + REPAIR_HEAL);
      f.state = 'idle';
      f.stateT = 0;
      world.sfx.repair();
      for (let i = 0; i < 12; i += 1) {
        world.particles.push({
          x: f.x + (world.rng() - 0.5) * 60, y: f.y - world.rng() * f.height,
          vx: 0, vy: -60 - world.rng() * 60, life: 0.6, maxLife: 0.6,
          size: 3 + world.rng() * 3, color: '#7dffce', grav: -40, shape: 'spark',
        });
      }
    }
  } else if (f.state === 'hit') {
    f.stateT += dt;
    if (f.stateT >= 0.28) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'dash') {
    f.stateT += dt;
    if (f.stateT >= 0.16) { f.state = 'idle'; f.stateT = 0; f.vx = 0; }
  } else if (f.state === 'block') {
    f.stateT += dt;
  } else {
    // idle / walk / jump: read the player's input.
    f.stateT += dt;
    const move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (input.jump) startJump(f);
    else if (input.punch) startPunch(f);
    else if (input.kick) startKick(f);
    else if (input.special) startSpecial(f);
    else if (input.repair) startRepair(f);
    else if (input.dash) startDash(f, f.facing);
    else if (input.block) startBlock(f, true);
    else if (f.state === 'block') startBlock(f, false);
    if (f.state === 'idle' || f.state === 'walk') {
      if (move !== 0 && f.onGround) {
        f.state = 'walk';
        f.walkCycle += dt * 10;
        f.vx = move * f.def.speed;
      } else if (f.onGround) {
        f.state = 'idle';
        f.vx = 0;
      }
    }
  }

  // Gravity and floor.
  if (!f.onGround || f.vy !== 0) {
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    if (f.y >= world.floorY) {
      f.y = world.floorY;
      f.vy = 0;
      f.onGround = true;
      if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; }
    }
  }
  f.x += f.vx * dt;
  // The conveyor belt drifts standing fighters along with it.
  if (f.onGround && (f.state === 'idle' || f.state === 'block' || f.state === 'walk')) {
    f.x += world.beltDir * world.beltSpeed * dt * (f.state === 'walk' ? 0.4 : 1);
  }
  // Arena walls and no walking through the other fighter.
  const half = f.width / 2;
  f.x = Math.max(70 + half, Math.min(1210 - half, f.x));
  const other = foe;
  const minGap = (f.width + other.width) / 2 - 6;
  if (Math.abs(f.x - other.x) < minGap && Math.abs(f.y - other.y) < 120) {
    f.x = other.x + (f.x > other.x ? minGap : -minGap);
  }
  if (f.state === 'dash') f.vx *= 0.9;
}
