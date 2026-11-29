[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Ahmadmukafi/best-two-player-fighting-game-20261129-1200-r1/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Ahmadmukafi/best-two-player-fighting-game-20261129-1200-r1/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# RUST RUMBLE

A 2D two-player arena fighter: **BOLT** (fast, low damage) vs **ANVIL** (slow, heavy),
two scrap-built robots sharing one screen and one keyboard in a junkyard arena.

- Punch, kick, block, jump and dash — every move has a visible range arc and a
  distinct hit spark, with hit-stop freeze frames, screen shake and dust.
- **Scrap meter:** landing hits builds scrap. A full meter buys ONE comeback
  special — BOLT's *Overdrive* flurry or ANVIL's *Slamquake* shockwave — or a
  repair that restores a chunk of health. A fight that can be turned around.
- **Stage hazards:** a conveyor belt drifts both fighters, and scrap crates drop
  mid-round — smash one for a big chunk of scrap.
- Health bars, round pips and a 60-second timer always on screen; best-of-3
  rounds, KO slow-mo with a "K.O." banner, winner pose, rematch with Enter.
- WebAudio bleeps generated in code; no audio files, no network requests.

## Controls

| | Move | Jump | Dash | Punch | Kick | Block | Special | Repair |
|---|---|---|---|---|---|---|---|---|
| **P1 — BOLT** | A / D | W | S | F | G | H | T (Overdrive) | R |
| **P2 — ANVIL** | ← / → | ↑ | ↓ | K | L | ; | P (Slamquake) | O |

Press Enter to start, Enter again after the match for a rematch.

## Layout

- `game/index.html` — the page that loads the game, offline, no network.
- `game/src/fighters.js` — the two robots: stats, palettes, state.
- `game/src/moves.js` — punches, kicks, blocks, dashes, specials, repairs.
- `game/src/stage.js` — the arena: conveyor belt, falling crates, seeded RNG.
- `game/src/input.js` — the shared keyboard, one map per player.
- `game/src/render.js` — the scrapyard, the robots, the HUD, the banners.
- `game/src/audio.js` — WebAudio bleeps generated in code.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — the loop, round flow, KO slow-mo, screenshot mode.
- `main.ts` — copies `game/` + `screenshots/` to the output and writes `dossier.json`.
