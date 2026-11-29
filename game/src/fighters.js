// RUST RUMBLE — fighter definitions and state.
// Two scrap-built robots with distinct silhouettes, palettes and stats:
// BOLT is fast and light, ANVIL is slow and heavy.

export const BOLT_DEF = {
  name: 'BOLT',
  title: 'Scrap Sprinter',
  body: '#2fb7e8',
  dark: '#0f6d94',
  light: '#8fe6ff',
  accent: '#ffe14d',
  visor: '#fff3a0',
  speed: 350,
  jumpVel: 980,
  punchDamage: 6,
  kickDamage: 9,
  punchRange: 104,
  kickRange: 142,
  punchTime: 0.22,
  kickTime: 0.38,
  width: 84,
  height: 205,
  slim: true,
};

export const ANVIL_DEF = {
  name: 'ANVIL',
  title: 'Junkyard Bruiser',
  body: '#ff7a2a',
  dark: '#8f3c0d',
  light: '#ffc08a',
  accent: '#7dffce',
  visor: '#ff5d5d',
  speed: 245,
  jumpVel: 880,
  punchDamage: 10,
  kickDamage: 15,
  punchRange: 108,
  kickRange: 146,
  punchTime: 0.28,
  kickTime: 0.46,
  width: 108,
  height: 222,
  slim: false,
};

/** A fresh fighter standing on the arena floor, feet at (x, y). */
export function createFighter(def, x, y, facing) {
  return {
    def,
    name: def.name,
    x,
    y,
    vx: 0,
    vy: 0,
    width: def.width,
    height: def.height,
    facing,
    hp: 100,
    maxHp: 100,
    displayHp: 100,
    scrap: 0,
    roundsWon: 0,
    state: 'idle',
    stateT: 0,
    onGround: true,
    blocking: false,
    hitFlash: 0,
    struck: false,
    specialHits: 0,
    walkCycle: 0,
    koLaid: false,
  };
}

/** Reset a fighter for a new round, keeping roundsWon and scrap at zero. */
export function resetFighter(f, x, y, facing) {
  f.x = x;
  f.y = y;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.hp = 100;
  f.displayHp = 100;
  f.scrap = 0;
  f.state = 'idle';
  f.stateT = 0;
  f.onGround = true;
  f.blocking = false;
  f.hitFlash = 0;
  f.struck = false;
  f.specialHits = 0;
  f.koLaid = false;
}
