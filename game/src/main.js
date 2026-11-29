// RUST RUMBLE — entry point: the game loop, round flow and screenshot mode.
// ?shot=clash|special|hazard|ko stages one frozen frame of a real fight
// for screenshots; without it, the game runs interactively from a title screen.

import { ANVIL_DEF, BOLT_DEF, createFighter, resetFighter } from './fighters.js';
import { applyHit, updateFighter } from './moves.js';
import { updateStage as updateStageFn } from './stage.js';
import { createStage } from './stage.js';
import { createKeyboard } from './input.js';
import { drawWorld } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

export const FLOOR_Y = 600;
export const ROUND_TIME = 60;
const STEP = 1 / 60;

function createWorld(seed) {
  const stage = createStage(seed);
  const world = {
    seed,
    rng: stage.rng,
    time: 0,
    floorY: FLOOR_Y,
    timer: ROUND_TIME,
    round: 1,
    phase: 'title',
    phaseT: 0,
    hitStop: 0,
    shake: 0,
    slowmo: 1,
    beltDir: stage.beltDir,
    beltSpeed: stage.beltSpeed,
    beltOffset: 0,
    gearAngle: 0,
    crateTimer: stage.crateTimer,
    crates: [],
    particles: [],
    sparks: [],
    arcs: [],
    shockwaves: [],
    banner: null,
    bannerSub: null,
    bannerColor: '#ffe14d',
    bannerT: 0,
    fighters: [
      createFighter(BOLT_DEF, 420, FLOOR_Y, 1),
      createFighter(ANVIL_DEF, 860, FLOOR_Y, -1),
    ],
    sfx,
    onKnockout,
  };
  return world;
}

function showBanner(world, text, sub, color) {
  world.banner = text;
  world.bannerSub = sub ?? null;
  world.bannerColor = color ?? '#ffe14d';
  world.bannerT = 0;
}

/** A fighter's health hit zero: slow-mo, K.O. banner, round to the winner. */
function onKnockout(world, winner, loser) {
  if (world.phase !== 'fight') return;
  world.phase = 'roundEnd';
  world.phaseT = 0;
  world.slowmo = 0.25;
  loser.state = 'ko';
  loser.stateT = 0;
  loser.koLaid = true;
  winner.roundsWon += 1;
  showBanner(world, 'K.O.', `${winner.name} WINS THE ROUND`, '#ffe14d');
  sfx.ko();
}

function endRoundByTime(world) {
  const [p1, p2] = world.fighters;
  const winner = p1.hp === p2.hp ? null : p1.hp > p2.hp ? p1 : p2;
  world.phase = 'roundEnd';
  world.phaseT = 0;
  if (winner) {
    winner.roundsWon += 1;
    const loser = winner === p1 ? p2 : p1;
    loser.state = 'ko';
    loser.stateT = 0;
    showBanner(world, 'TIME!', `${winner.name} WINS THE ROUND`, '#8fe6ff');
  } else {
    showBanner(world, 'DRAW', 'NO WINNER THIS ROUND', '#fff');
  }
}

function startRound(world) {
  const [p1, p2] = world.fighters;
  resetFighter(p1, 420, FLOOR_Y, 1);
  resetFighter(p2, 860, FLOOR_Y, -1);
  world.timer = ROUND_TIME;
  world.phase = 'fight';
  world.phaseT = 0;
  world.slowmo = 1;
  world.beltDir = world.round % 2 === 1 ? 1 : -1;
  world.crates = [];
  world.crateTimer = 5;
  world.particles = [];
  world.sparks = [];
  world.arcs = [];
  world.shockwaves = [];
  showBanner(world, `ROUND ${world.round}`, 'FIGHT!', '#ffe14d');
  sfx.round();
}

/** One fixed step of the fight. Inputs are the two players' control states. */
export function stepWorld(world, input1, input2, dt) {
  world.time += dt;
  world.bannerT += dt;
  if (world.bannerT > 1.6 && world.phase === 'fight') world.banner = null;
  if (world.phase === 'roundEnd') {
    world.phaseT += dt;
    if (world.phaseT > 0.4) world.slowmo = 1;
    const [p1, p2] = world.fighters;
    const winner = p1.roundsWon > p2.roundsWon ? p1 : p2.roundsWon > p1.roundsWon ? p2 : null;
    if (world.phaseT > 2.6) {
      if (winner && winner.roundsWon >= 2) {
        world.phase = 'matchEnd';
        world.phaseT = 0;
        winner.state = 'win';
        showBanner(world, `${winner.name} WINS!`, 'CHAMPION OF THE SCRAPYARD — PRESS ENTER', '#7dffce');
      } else {
        world.round += 1;
        startRound(world);
      }
    }
  }
  if (world.phase === 'fight') {
    world.timer -= dt;
    if (world.timer <= 0) {
      world.timer = 0;
      endRoundByTime(world);
    }
  }
  // Hit-stop freezes the fighters for a few frames after a clean hit.
  if (world.hitStop > 0) {
    world.hitStop -= dt;
  } else if (world.phase === 'fight' || world.phase === 'roundEnd') {
    const scaled = dt * world.slowmo;
    const [p1, p2] = world.fighters;
    updateFighter(p1, p2, world, scaled, input1);
    updateFighter(p2, p1, world, scaled, input2);
    updateStageFn(world, scaled);
    // Shockwaves race along the floor and hurt a grounded foe the front reaches.
    for (const wv of world.shockwaves) {
      wv.r += wv.speed * scaled;
      const foe = wv.owner === p1 ? p2 : p1;
      if (!wv.hitDone && foe.onGround && foe.hp > 0 &&
        Math.abs(foe.x - wv.x) < wv.r + 40 && Math.abs(foe.x - wv.x) > wv.r - 70) {
        wv.hitDone = true;
        applyHit(wv.owner, foe, world, 14, { knockback: 520, pop: 260 });
      }
    }
    world.shockwaves = world.shockwaves.filter((w) => w.r < w.maxR);
  }
  // Particles, sparks and range arcs always age, even in hit-stop.
  for (const p of world.particles) {
    p.life -= dt;
    p.vy += p.grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y > FLOOR_Y + 4) { p.y = FLOOR_Y + 4; p.vy *= -0.3; }
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const s of world.sparks) s.life -= dt;
  world.sparks = world.sparks.filter((s) => s.life > 0);
  for (const a of world.arcs) a.life -= dt;
  world.arcs = world.arcs.filter((a) => a.life > 0);
  world.shake = Math.max(0, world.shake - dt * 26);
}

function boot() {
  const canvas = document.getElementById('game');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') ?? 7) || 7;
  const world = createWorld(seed);
  if (shot) {
    // Screenshot mode: stage one frozen frame of a real fight, then hold it.
    stageShot(shot, world, stepWorld);
    drawWorld(ctx, world);
    document.title = `RUST RUMBLE — ${shot}`;
    return;
  }
  const kb = createKeyboard();
  kb.attach();
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += elapsed;
    const i1 = kb.read(0);
    const i2 = kb.read(1);
    if (world.phase === 'title' && kb.enterPressed()) {
      sfx.ensure();
      startRound(world);
    } else if (world.phase === 'matchEnd' && kb.enterPressed()) {
      world.round = 1;
      world.fighters[0].roundsWon = 0;
      world.fighters[1].roundsWon = 0;
      startRound(world);
    }
    while (acc >= STEP) {
      stepWorld(world, i1, i2, STEP);
      acc -= STEP;
    }
    kb.endFrame();
    drawWorld(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (typeof window !== 'undefined') boot();
