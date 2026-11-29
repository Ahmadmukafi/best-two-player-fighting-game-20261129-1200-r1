// RUST RUMBLE — the stage: a scrapyard arena with a drifting conveyor belt
// and crates that drop mid-round and can be smashed for scrap.
// A small seeded RNG keeps every staged screenshot reproducible.

/** Deterministic RNG (mulberry32) so staged shots always give the same frame. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createStage(seed) {
  return {
    rng: mulberry32(seed),
    beltDir: 1,
    beltSpeed: 26,
    beltOffset: 0,
    crateTimer: 5,
    crates: [],
    gearAngle: 0,
  };
}

/** A crate drops from the gantry at a random x and thuds onto the belt. */
function spawnCrate(world) {
  const x = 220 + world.rng() * 840;
  world.crates.push({ x, y: -40, vy: 0, landed: false, smashed: false, wobble: world.rng() * 6 });
}

export function updateStage(world, dt) {
  world.beltOffset += world.beltDir * world.beltSpeed * dt;
  world.gearAngle += dt * 0.4;
  world.crateTimer -= dt;
  if (world.crateTimer <= 0) {
    spawnCrate(world);
    world.crateTimer = 6 + world.rng() * 5;
  }
  for (const crate of world.crates) {
    if (crate.smashed) continue;
    if (!crate.landed) {
      crate.vy += 1400 * dt;
      crate.y += crate.vy * dt;
      if (crate.y >= world.floorY - 26) {
        crate.y = world.floorY - 26;
        crate.landed = true;
        world.shake = Math.max(world.shake, 3);
        world.sfx.thud();
      }
    } else {
      // Landed crates ride the belt until they slide off the edge.
      crate.x += world.beltDir * world.beltSpeed * dt;
    }
  }
  world.crates = world.crates.filter((c) => !c.smashed && c.x > 40 && c.x < 1240);
}
