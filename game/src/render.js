// RUST RUMBLE — rendering: the scrapyard stage, the two robots, the HUD
// (health bars, round pips, timer, scrap meters) and the fight's sparks,
// range arcs, shockwaves and banners. Everything is drawn, nothing is loaded.

const W = 1280;
const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, world) {
  // Dusk sky over the scrapyard.
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#1b1030');
  sky.addColorStop(0.55, '#57244a');
  sky.addColorStop(1, '#b34a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 620);
  // Stars and drifting smoke in the dusk sky.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (const [sx, sy, sr] of [[90, 90, 2], [300, 60, 2], [520, 120, 1.5], [760, 70, 2], [900, 180, 1.5], [1180, 90, 2], [180, 200, 1.5], [420, 200, 2]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(1050, 150, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,179,71,0.25)';
  ctx.beginPath();
  ctx.arc(1050, 150, 92, 0, Math.PI * 2);
  ctx.fill();
  // Distant cranes and smokestacks.
  ctx.fillStyle = '#241534';
  ctx.fillRect(60, 300, 26, 320);
  ctx.fillRect(86, 330, 180, 16);
  ctx.fillRect(1130, 260, 34, 360);
  ctx.fillRect(1180, 300, 20, 320);
  ctx.fillRect(300, 380, 18, 240);
  ctx.fillRect(330, 350, 90, 14);
  // Piles of scrap.
  ctx.fillStyle = '#2e1d2e';
  ctx.beginPath();
  ctx.moveTo(0, 620); ctx.lineTo(120, 470); ctx.lineTo(260, 620); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1020, 620); ctx.lineTo(1160, 480); ctx.lineTo(1280, 620); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d2740';
  ctx.beginPath();
  ctx.arc(150, 540, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.arc(1140, 545, 30, 0, Math.PI * 2); ctx.fill();
  // Brick back wall with rivets and a turning gear.
  ctx.fillStyle = '#4a2c33';
  ctx.fillRect(0, 430, W, 190);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 450; y < 620; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 0; x < W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x, 620); ctx.stroke();
  }
  ctx.fillStyle = '#33202a';
  ctx.beginPath();
  ctx.arc(640, 300, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(640, 300);
  ctx.rotate(world.gearAngle);
  ctx.fillStyle = '#5c3a2e';
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-11, -96, 22, 26);
  }
  ctx.restore();
  ctx.fillStyle = '#7a4a30';
  ctx.beginPath();
  ctx.arc(640, 300, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RUST RUMBLE', 640, 308);
  // Hanging chains.
  ctx.strokeStyle = '#1c1218';
  ctx.lineWidth = 6;
  for (const x of [220, 420, 860, 1060]) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 120); ctx.stroke();
  }
  // Floor: metal plates, then the conveyor belt with moving chevrons.
  const floor = ctx.createLinearGradient(0, 600, 0, 720);
  floor.addColorStop(0, '#6b5a44');
  floor.addColorStop(1, '#3a2f26');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, W, 120);
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(0, 600, W, 34);
  ctx.fillStyle = '#3d3d48';
  for (let x = 0; x < W; x += 96) {
    const cx = x + ((world.beltOffset % 96) + 96) % 96;
    ctx.beginPath();
    ctx.moveTo(cx, 606); ctx.lineTo(cx + 26, 617); ctx.lineTo(cx, 628); ctx.lineTo(cx - 12, 617);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = world.beltDir > 0 ? '#ffe14d' : '#7dffce';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(world.beltDir > 0 ? 'BELT >>>' : '<<< BELT', 24, 626);
  // Hazard stripes at the arena edges.
  for (const x0 of [0, 1240]) {
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#e8b400' : '#1c1218';
      ctx.fillRect(x0 + i * 10, 634, 10, 86);
    }
  }
}

function drawCrate(ctx, crate) {
  ctx.save();
  ctx.translate(crate.x, crate.y);
  ctx.rotate(Math.sin(crate.wobble) * 0.02);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-26, -52, 52, 52);
  ctx.strokeStyle = '#5d3a17';
  ctx.lineWidth = 3;
  ctx.strokeRect(-26, -52, 52, 52);
  ctx.beginPath();
  ctx.moveTo(-26, -26); ctx.lineTo(26, -26);
  ctx.moveTo(0, -52); ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SCRAP', 0, -30);
  ctx.restore();
}

function drawRobot(ctx, f, world) {
  const d = f.def;
  const flash = f.hitFlash > 0;
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    // Knocked out flat on the belt.
    ctx.translate(0, -f.height * 0.08);
    ctx.rotate(f.facing * Math.PI * 0.48);
    ctx.translate(0, -f.height * 0.42);
  }
  const bob = f.state === 'idle' ? Math.sin(world.time * 3 + (f.name === 'BOLT' ? 0 : 2)) * 2 : 0;
  const scaleX = f.facing;
  ctx.scale(scaleX, 1);
  ctx.translate(0, bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, f.width * 0.62, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const w = f.width;
  const h = f.height;
  const legH = h * 0.24;
  const torsoH = h * 0.42;
  const torsoY = -legH - torsoH;
  const slim = d.slim ? 0.82 : 1;
  // Legs.
  const stepping = f.state === 'walk' ? Math.sin(f.walkCycle) * 10 : 0;
  const kicking = f.state === 'kick';
  ctx.fillStyle = d.dark;
  if (kicking) {
    // Front leg extended for the kick.
    ctx.fillRect(-6, torsoY + torsoH - 8, w * 0.62, 16);
    ctx.fillStyle = d.light;
    ctx.fillRect(w * 0.52, torsoY + torsoH - 10, 22, 20);
    ctx.fillStyle = d.dark;
    ctx.fillRect(-w * 0.2, -legH, 16, legH);
  } else if (!f.onGround) {
    ctx.fillRect(-w * 0.22, -legH + 8, 15, legH - 14);
    ctx.fillRect(w * 0.06, -legH + 2, 15, legH - 8);
  } else {
    ctx.fillRect(-w * 0.22, -legH, 15, legH - stepping * 0.4);
    ctx.fillRect(w * 0.06, -legH, 15, legH + stepping * 0.4);
  }
  // Back arm.
  ctx.fillStyle = d.dark;
  ctx.fillRect(-w * 0.42, torsoY + 10, 14, torsoH * 0.55);
  // Torso with chest plate and emblem.
  ctx.fillStyle = d.body;
  rr(ctx, -w * 0.32 * slim - 6, torsoY, w * 0.64 * slim + 12, torsoH, 10);
  ctx.fill();
  ctx.fillStyle = d.dark;
  rr(ctx, -w * 0.32 * slim - 6, torsoY + torsoH - 14, w * 0.64 * slim + 12, 14, 6);
  ctx.fill();
  ctx.fillStyle = d.accent;
  if (d.slim) {
    // BOLT's lightning emblem.
    ctx.beginPath();
    ctx.moveTo(6, torsoY + 8); ctx.lineTo(-6, torsoY + torsoH * 0.55);
    ctx.lineTo(2, torsoY + torsoH * 0.55); ctx.lineTo(-6, torsoY + torsoH - 8);
    ctx.lineTo(10, torsoY + torsoH * 0.5); ctx.lineTo(2, torsoY + torsoH * 0.5);
    ctx.closePath(); ctx.fill();
  } else {
    // ANVIL's anvil emblem.
    ctx.fillRect(-12, torsoY + 12, 24, 8);
    ctx.fillRect(-8, torsoY + 20, 16, 14);
    ctx.fillRect(-14, torsoY + 34, 28, 6);
  }
  // Shoulder plates (ANVIL's are wide, BOLT's slim).
  ctx.fillStyle = d.light;
  const shoulder = d.slim ? 14 : 24;
  rr(ctx, -w * 0.42, torsoY - 4, shoulder, 18, 7);
  ctx.fill();
  rr(ctx, w * 0.42 - shoulder, torsoY - 4, shoulder, 18, 7);
  ctx.fill();
  // Head with glowing visor.
  const headY = torsoY - h * 0.2;
  ctx.fillStyle = d.body;
  rr(ctx, -w * 0.24, headY, w * 0.48, h * 0.2, 8);
  ctx.fill();
  ctx.fillStyle = d.visor;
  ctx.fillRect(2, headY + h * 0.06, w * 0.22, 9);
  if (d.slim) {
    // BOLT's antenna with a blinking tip.
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, headY); ctx.lineTo(-8, headY - 22); ctx.stroke();
    ctx.fillStyle = Math.floor(world.time * 4) % 2 === 0 ? '#ff5d5d' : '#ffb347';
    ctx.beginPath(); ctx.arc(-8, headY - 24, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    // ANVIL's riveted brow.
    ctx.fillStyle = d.dark;
    ctx.fillRect(-w * 0.24, headY + 2, w * 0.48, 5);
    for (const rx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(rx, headY + 4, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Front arm: punch extends it, win raises it, block holds a guard plate.
  const armY = torsoY + 12;
  ctx.fillStyle = d.body;
  if (f.state === 'punch') {
    const ext = f.stateT < f.def.punchTime * 0.45
      ? (f.stateT / (f.def.punchTime * 0.45)) * 52
      : 52 - ((f.stateT - f.def.punchTime * 0.45) / (f.def.punchTime * 0.55)) * 52;
    ctx.fillRect(w * 0.28, armY, 26 + ext, 15);
    ctx.fillStyle = d.light;
    ctx.fillRect(w * 0.28 + 26 + ext - 4, armY - 3, 20, 21);
  } else if (f.state === 'win') {
    ctx.save();
    ctx.translate(w * 0.3, armY);
    ctx.rotate(-2.4);
    ctx.fillRect(0, -46, 15, 52);
    ctx.fillStyle = d.light;
    ctx.fillRect(-3, -58, 21, 16);
    ctx.restore();
  } else if (f.state === 'block') {
    ctx.fillStyle = d.light;
    rr(ctx, w * 0.34, armY - 22, 12, torsoH * 0.8, 6);
    ctx.fill();
    ctx.strokeStyle = d.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.34, armY - 22, 12, torsoH * 0.8);
  } else if (f.state === 'special' && d.name === 'BOLT') {
    // Overdrive flurry: both fists blurred forward.
    ctx.fillStyle = d.light;
    ctx.fillRect(w * 0.28, armY - 8, 46, 13);
    ctx.fillRect(w * 0.28, armY + 10, 46, 13);
    ctx.fillStyle = 'rgba(143,230,255,0.5)';
    ctx.fillRect(w * 0.28 + 46, armY - 8, 22, 13);
    ctx.fillRect(w * 0.28 + 46, armY + 10, 22, 13);
  } else if (f.state === 'special') {
    // ANVIL rears back for the slam.
    ctx.fillRect(w * 0.28, armY - 34, 15, 52);
    ctx.fillStyle = d.light;
    ctx.fillRect(w * 0.24, armY - 46, 22, 16);
  } else {
    ctx.fillRect(w * 0.28, armY, 26, 15);
    ctx.fillStyle = d.light;
    ctx.fillRect(w * 0.28 + 22, armY - 2, 16, 19);
  }
  // Hit flash: a brief white sheen over the torso only, never a blank box.
  if (flash) {
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#ffffff';
    rr(ctx, -w * 0.32 * slim - 6, torsoY, w * 0.64 * slim + 12, torsoH, 10);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (f.state === 'repair') {
    ctx.globalAlpha = 0.4 + 0.3 * Math.sin(world.time * 10);
    ctx.fillStyle = '#7dffce';
    ctx.beginPath(); ctx.arc(0, torsoY + torsoH / 2, w * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawRangeArc(ctx, arc) {
  ctx.save();
  ctx.globalAlpha = 0.45 * (arc.life / arc.maxLife);
  ctx.fillStyle = arc.color;
  ctx.beginPath();
  ctx.moveTo(arc.x, arc.y);
  ctx.arc(arc.x, arc.y, arc.range, arc.facing > 0 ? -0.7 : Math.PI - 0.7, arc.facing > 0 ? 0.7 : Math.PI + 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHealthBar(ctx, f, x, y, w, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x - 4, y - 4, w + 8, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y, w, 22);
  // Ghost of recent damage trails behind the live bar.
  const ghostW = (f.displayHp / f.maxHp) * w;
  ctx.fillStyle = '#ffffff';
  if (flip) ctx.fillRect(x + w - ghostW, y, ghostW, 22);
  else ctx.fillRect(x, y, ghostW, 22);
  const hpW = (f.hp / f.maxHp) * w;
  const hue = f.hp > 50 ? '#58d654' : f.hp > 25 ? '#ffcf3d' : '#ff4d4d';
  ctx.fillStyle = hue;
  if (flip) ctx.fillRect(x + w - hpW, y, hpW, 22);
  else ctx.fillRect(x, y, hpW, 22);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 22);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(f.name, flip ? x + w : x, y - 8);
}

function drawScrapMeter(ctx, f, x, y, w, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  rr(ctx, x - 3, y - 3, w + 6, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#1c1218';
  ctx.fillRect(x, y, w, 10);
  const full = f.scrap >= 100;
  ctx.fillStyle = full ? (Math.floor(worldTimePulse() * 2) % 2 === 0 ? '#ffe14d' : '#ff9a3d') : '#ff9a3d';
  const sw = (f.scrap / 100) * w;
  if (flip) ctx.fillRect(x + w - sw, y, sw, 10);
  else ctx.fillRect(x, y, sw, 10);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = flip ? 'right' : 'left';
  const label = full
    ? `SCRAP FULL — ${f.def.name === 'BOLT' ? 'T: OVERDRIVE' : 'P: SLAMQUAKE'} / ${f.def.name === 'BOLT' ? 'R' : 'O'}: REPAIR`
    : 'SCRAP';
  ctx.fillText(label, flip ? x + w : x, y + 26);
}

// Pulse helper kept tiny so the meter blink reads the same every frame.
let pulseT = 0;
function worldTimePulse() { return pulseT; }

function drawPips(ctx, wins, x, y, flip) {
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.arc(x + (flip ? -i * 22 : i * 22), y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? '#ffe14d' : 'rgba(0,0,0,0.5)';
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawHUD(ctx, world) {
  pulseT = world.time;
  const [p1, p2] = world.fighters;
  drawHealthBar(ctx, p1, 40, 26, 460, false);
  drawHealthBar(ctx, p2, 780, 26, 460, true);
  drawScrapMeter(ctx, p1, 40, 62, 460, false);
  drawScrapMeter(ctx, p2, 780, 62, 460, true);
  drawPips(ctx, p1.roundsWon, 40, 108, false);
  drawPips(ctx, p2.roundsWon, 1240, 108, true);
  // Timer in a steel hexagon.
  ctx.fillStyle = '#1c1218';
  ctx.beginPath();
  ctx.moveTo(640, 8); ctx.lineTo(686, 30); ctx.lineTo(686, 66); ctx.lineTo(640, 88); ctx.lineTo(594, 66); ctx.lineTo(594, 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffe14d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(world.timer))), 640, 62);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`ROUND ${world.round}`, 640, 108);
  // Controls reminder along the bottom, one line per player so nothing clips.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('P1  A/D move · W jump · F punch · G kick · H block · T special · R repair', 24, 706);
  ctx.textAlign = 'right';
  ctx.fillText('P2  ←/→ move · ↑ jump · K punch · L kick · ; block · P special · O repair', 1256, 706);
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    if (p.shape === 'spark') {
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size * 0.4);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (const s of world.sparks) {
    const a = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = a;
    ctx.strokeStyle = s.kind === 'block' ? '#9fd8ff' : '#ffe14d';
    ctx.lineWidth = 4;
    const r = 14 + (1 - a) * 26;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      ctx.moveTo(s.x + Math.cos(ang) * r * 0.4, s.y + Math.sin(ang) * r * 0.4);
      ctx.lineTo(s.x + Math.cos(ang) * r, s.y + Math.sin(ang) * r);
    }
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.kind === 'block' ? 'BLOCK' : `-${s.damage}`, s.x, s.y - 34);
  }
  ctx.globalAlpha = 1;
  for (const wv of world.shockwaves) {
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(wv.x, world.floorY, wv.r, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(wv.x, world.floorY, wv.r * 0.85, Math.PI, 0);
    ctx.stroke();
  }
}

function drawBanner(ctx, world) {
  if (!world.banner) return;
  const pop = world.bannerT < 0.15 ? world.bannerT / 0.15 : 1;
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(pop, pop);
  ctx.font = 'bold 92px monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#1c1218';
  ctx.strokeText(world.banner, 0, 0);
  ctx.fillStyle = world.bannerColor;
  ctx.fillText(world.banner, 0, 0);
  if (world.bannerSub) {
    ctx.font = 'bold 30px monospace';
    ctx.lineWidth = 8;
    ctx.strokeText(world.bannerSub, 0, 56);
    ctx.fillStyle = '#fff';
    ctx.fillText(world.bannerSub, 0, 56);
  }
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10,6,16,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 96px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RUST RUMBLE', 640, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('BOLT  vs  ANVIL — two robots, one belt, no mercy', 640, 310);
  ctx.fillStyle = '#8fe6ff';
  ctx.font = '21px monospace';
  ctx.fillText('P1  A/D move · W jump · F punch · G kick · H block · T special (Overdrive) · R repair', 640, 380);
  ctx.fillStyle = '#ffc08a';
  ctx.fillText('P2  ←/→ move · ↑ jump · K punch · L kick · ; block · P special (Slamquake) · O repair', 640, 414);
  ctx.fillStyle = '#7dffce';
  ctx.fillText('Land hits to build SCRAP — a full meter buys a comeback special or a repair.', 640, 448);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px monospace';
  if (Math.floor(world.time * 2) % 2 === 0) ctx.fillText('PRESS ENTER TO FIGHT', 640, 530);
}

/** Draw one frozen frame of the world (used by the game loop and by shots). */
export function drawWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0.3) {
    ctx.translate((world.rng() - 0.5) * world.shake, (world.rng() - 0.5) * world.shake);
  }
  drawBackground(ctx, world);
  for (const crate of world.crates) drawCrate(ctx, crate);
  for (const arc of world.arcs) drawRangeArc(ctx, arc);
  // The fighter further back (higher y) draws first.
  const [a, b] = [...world.fighters].sort((x, y) => x.y - y.y);
  drawRobot(ctx, a, world);
  drawRobot(ctx, b, world);
  drawParticles(ctx, world);
  ctx.restore();
  drawHUD(ctx, world);
  drawBanner(ctx, world);
  if (world.phase === 'title') drawTitle(ctx, world);
}
