// shots.js — deterministic screenshot staging. ?shot=start|play|special|end
// (with an optional &seed=) puts the game in one frozen, readable scene so
// the screenshots are real renders of this code, not composites.
// In shot mode the simulation does not advance: the staged frame repeats.

import { MOVES } from './fighters.js';

function sparkAt(fx, x, y, color, size) {
  fx.sparks.push({ x, y, vx: 0, vy: 0, life: 12, maxLife: 12, size, color, star: false });
}

export function stageShot(m, fx, search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  m.phase = 'fight';
  m.phaseFrame = 0;

  if (shot === 'start') {
    m.phase = 'title';
    return shot;
  }

  if (shot === 'play') {
    // Mid-fight: KARA's heavy connects, ZEPH reels back, both bars visible.
    m.timerFrames = 42 * 60;
    m.p1.hp = 68; m.p2.hp = 54;
    m.p1.x = 540; m.p2.x = 690;
    m.p1.facing = 1; m.p2.facing = -1;
    m.p1.state = 'attack'; m.p1.stateFrame = 12;
    m.p1.move = MOVES.heavy; m.p1.moveFrame = MOVES.heavy.startup + 1;
    m.p2.state = 'hitstun'; m.p2.stateFrame = 4; m.p2._stunFrames = 17; m.p2.flash = 5;
    const hx = 668, hy = 600 - 78;
    fx.burst(hx, hy, m.p1.def.glow, 4);
    sparkAt(fx, hx - 14, hy - 10, '#ffffff', 4);
    sparkAt(fx, hx + 16, hy + 6, '#ffd166', 3);
    return shot;
  }

  if (shot === 'special') {
    // Longest reach on display: KARA's special wave reaches a blocking ZEPH.
    m.timerFrames = 35 * 60;
    m.p1.hp = 81; m.p2.hp = 63;
    m.p1.x = 500; m.p2.x = 720;
    m.p1.facing = 1; m.p2.facing = -1;
    m.p1.state = 'attack'; m.p1.stateFrame = 16;
    m.p1.move = MOVES.special; m.p1.moveFrame = MOVES.special.startup + 2;
    m.p2.state = 'block'; m.p2.stateFrame = 9; m.p2.blocking = true;
    const hx = 724, hy = 600 - 84;
    fx.burst(hx, hy, '#7dd3fc', 2);
    sparkAt(fx, hx, hy - 16, '#a5f3fc', 4);
    return shot;
  }

  if (shot === 'end') {
    // The round ends with a winner: K.O. banner, ZEPH down, KARA standing.
    m.phase = 'matchEnd';
    m.phaseFrame = 30;
    m.matchWinner = m.p1;
    m.p1.roundsWon = 2; m.p2.roundsWon = 0;
    m.p1.hp = 45; m.p2.hp = 0;
    m.p1.x = 600; m.p2.x = 830;
    m.p1.facing = 1; m.p2.facing = -1;
    m.p1.state = 'win'; m.p1.stateFrame = 30;
    m.p2.state = 'ko'; m.p2.stateFrame = 30;
    m.timerFrames = 0;
    return shot;
  }

  return null;
}
