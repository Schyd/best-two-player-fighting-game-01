# Ember Clash — a two-player fighting game

![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Schyd/best-two-player-fighting-game-01/rank.svg)](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Schyd/best-two-player-fighting-game-01/reward.svg)](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for the [make.fun best two-player fighting game bounty](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200). Two players, one keyboard, one lantern-lit arena.

**KARA, the Ember Knight** (tall, crimson) vs **ZEPH, the Storm Brawler** (short, teal) — best of 3 rounds, 60 seconds a round.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- **P1 — KARA:** A/D move · W jump · S block · F jab · G heavy · H special
- **P2 — ZEPH:** ←/→ move · ↑ jump · ↓ block · J jab · K heavy · L special
- **Rematch:** R (or click) after a K.O.

## The moves

Each fighter has three attacks with different reach, speed and recovery:

| Move | Reach | Speed | Damage | Notes |
| --- | --- | --- | --- | --- |
| Jab | short | fast | 5 | safe poke, quick recovery |
| Heavy | long | slow | 11 | big punish, long recovery |
| Special | longest | slowest | 16 | lunging wave, 4 s cooldown |

Blocking (hold S / ↓) stops all damage but leaves you in blockstun — block the heavy, then punish. Hits freeze the action for a frame (hitstop), throw sparks, and shake the screen. A K.O. plays in slow motion, then the winner takes the round.

Screenshots in `screenshots/` are real renders of this code (`?shot=` scenes): title, mid-fight heavy connecting, special wave vs block, and the K.O. banner.

## Structure

The source is split into one-job modules under `game/src/`:

- `fighters.js` — the two original fighters and the move set
- `combat.js` — movement, hitboxes, hitstun/blockstun, hitstop
- `input.js` — two-player keyboard input with an input buffer
- `match.js` — rounds, timer, best-of-3, K.O. slow-mo
- `render.js` — canvas drawing: fighters, HUD, sparks, banners
- `stages.js` — the Floating Lantern Arena
- `shots.js` — deterministic screenshot scenes (`?shot=start|play|special|end`)
- `fx.js` — hit sparks, screen shake, hitstop
- `audio.js` — synthesized WebAudio sound effects (no audio files)
- `main.js` — bootstrap and the fixed 1/60 s game loop

`main.ts` (root) copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with the kit's `buildDossier`.

## License

MIT — see [LICENSE](LICENSE).
