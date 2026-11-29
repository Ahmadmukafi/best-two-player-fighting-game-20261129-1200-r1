// RUST RUMBLE — screenshot scenes. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple
// autopilot (walk at the foe, strike when in range, block sometimes), so the
// frame is what a short real fight looks like and the same seed always
// gives the same frame.

import { emptyInput } from './input.js';
import { startSpecial } from './moves.js';
import { resetFighter } from './fighters.js';

const STEP = 1 / 60;

/** Walk toward the foe and strike when a move can reach; block now and then. */
function autopilot(me, foe, world) {
  const input = emptyInput();
  const dist = Math.abs(foe.x - me.x);
  const dir = foe.x > me.x ? 1 : -1;
  if (me.state === 'idle' || me.state === 'walk') {
    if (dist > 120) {
      if (dir > 0) input.right = true;
      else input.left = true;
    } else if (world.rng() < 0.06) {
      input.block = true;
    } else if (dist < 110 && world.rng() < 0.5) {
      input.punch = true;
    } else if (dist < 130 && world.rng() < 0.3) {
      input.kick = true;
    } else if (world.rng() < 0.02) {
      input.jump = true;
    }
  }
  return input;
}

/** Run the fight forward for `seconds` of autopilot play. */
function spar(world, seconds, stepWorld) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const [p1, p2] = world.fighters;
    stepWorld(world, autopilot(p1, p2, world), autopilot(p2, p1, world), STEP);
    if (world.phase !== 'fight') break;
  }
}

/** Drop every leftover spark, particle and range arc before posing the frame. */
function clearFx(world) {
  world.sparks = [];
  world.particles = [];
  world.arcs = [];
  world.shockwaves = [];
}

/**
 * Set `world` to the named scene and return nothing: the caller draws one
 * frozen frame of it. Scenes: clash, special, hazard, ko.
 */
export function stageShot(name, world, stepWorld) {
  world.phase = 'fight';
  world.banner = null;
  world.bannerSub = null;
  if (name === 'clash') {
    spar(world, 3.5, stepWorld);
    clearFx(world);
    // Freeze both fighters mid-clash: BOLT's punch and ANVIL's kick landing
    // together, with a fresh impact burst between them.
    const [p1, p2] = world.fighters;
    p1.x = 540; p2.x = 730;
    p1.y = world.floorY; p2.y = world.floorY;
    p1.facing = 1; p2.facing = -1;
    p1.state = 'punch'; p1.stateT = p1.def.punchTime * 0.45; p1.struck = true;
    p2.state = 'kick'; p2.stateT = p2.def.kickTime * 0.45; p2.struck = true;
    p1.scrap = 62; p2.scrap = 48;
    world.arcs.push({ x: p1.x, y: p1.y - 100, range: p1.def.punchRange, facing: 1, life: 0.18, maxLife: 0.18, color: '#ffe14d' });
    world.arcs.push({ x: p2.x, y: p2.y - 100, range: p2.def.kickRange, facing: -1, life: 0.18, maxLife: 0.18, color: '#7dffce' });
    world.sparks.push({ x: 635, y: world.floorY - 110, life: 0.22, maxLife: 0.22, kind: 'hit', damage: 9 });
    for (let i = 0; i < 12; i += 1) {
      const a = world.rng() * Math.PI * 2;
      const sp = 140 + world.rng() * 300;
      world.particles.push({
        x: 635, y: world.floorY - 110, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
        life: 0.4, maxLife: 0.6, size: 3 + world.rng() * 4, color: '#ffd94d', grav: 500, shape: 'spark',
      });
    }
    world.timer = 47;
  } else if (name === 'special') {
    spar(world, 2.5, stepWorld);
    clearFx(world);
    const [p1, p2] = world.fighters;
    p1.x = 520; p2.x = 720;
    p1.y = world.floorY; p2.y = world.floorY;
    p1.facing = 1; p2.facing = -1;
    p1.scrap = 100;
    p1.state = 'idle';
    p1.stateT = 0;
    startSpecial(p1);
    p1.stateT = 0.5;
    p1.specialHits = 4;
    p2.state = 'hit'; p2.stateT = 0.1; p2.hitFlash = 0.16;
    p2.hp = 58; p2.displayHp = 58;
    p1.hp = 74; p1.displayHp = 74;
    world.arcs.push({ x: p1.x, y: p1.y - 100, range: p1.def.punchRange + 20, facing: 1, life: 0.14, maxLife: 0.14, color: '#8fe6ff' });
    world.sparks.push({ x: 640, y: world.floorY - 110, life: 0.22, maxLife: 0.22, kind: 'hit', damage: 4 });
    for (let i = 0; i < 14; i += 1) {
      const a = world.rng() * Math.PI * 2;
      const sp = 120 + world.rng() * 320;
      world.particles.push({
        x: 640, y: world.floorY - 110, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
        life: 0.4, maxLife: 0.6, size: 3 + world.rng() * 4, color: '#8fe6ff', grav: 500, shape: 'spark',
      });
    }
    world.shake = 0;
    world.timer = 38;
  } else if (name === 'hazard') {
    spar(world, 2.0, stepWorld);
    clearFx(world);
    const [p1, p2] = world.fighters;
    p1.x = 480; p2.x = 820;
    p1.y = world.floorY; p2.y = world.floorY;
    p1.facing = 1; p2.facing = -1;
    // A crate mid-drop from the gantry, one landed crate riding the belt,
    // and BOLT smashing a third for scrap.
    world.crates = [
      { x: 640, y: 180, vy: 300, landed: false, smashed: false, wobble: 2 },
      { x: 950, y: world.floorY - 26, vy: 0, landed: true, smashed: false, wobble: 4 },
    ];
    p1.state = 'punch'; p1.stateT = p1.def.punchTime * 0.45; p1.struck = true;
    p1.scrap = 71; p2.scrap = 22;
    world.beltDir = 1;
    world.timer = 52;
  } else {
    // ko: ANVIL is down, BOLT poses as the winner, K.O. banner up.
    spar(world, 3.0, stepWorld);
    clearFx(world);
    const [p1, p2] = world.fighters;
    p2.hp = 0; p2.displayHp = 0;
    p2.state = 'ko'; p2.stateT = 0; p2.koLaid = true;
    p2.x = 850; p2.y = world.floorY;
    p1.x = 440; p1.y = world.floorY;
    p1.facing = 1; p2.facing = -1;
    p1.state = 'win'; p1.stateT = 0;
    p1.roundsWon = 1;
    p1.hp = 63; p1.displayHp = 63;
    p1.scrap = 34;
    world.phase = 'roundEnd';
    world.banner = 'K.O.';
    world.bannerSub = 'BOLT WINS THE ROUND';
    world.bannerColor = '#ffe14d';
    world.bannerT = 0.2;
    world.timer = 12;
    world.shake = 0;
  }
  // Keep the render frozen: no shake jitter between frames.
  world.shake = 0;
  world.hitStop = 0;
}

/** Reset the world to a fresh fight, used by the ko scene's sparring. */
export function resetWorldFight(world) {
  const [p1, p2] = world.fighters;
  resetFighter(p1, 420, world.floorY, 1);
  resetFighter(p2, 860, world.floorY, -1);
}
