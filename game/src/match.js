// match.js — the match state machine: title → intro → fight → round end
// → next round, best of 3, KO slow-mo, rematch. The timer is 60 seconds
// per round; a timeout goes to the fighter with more health left.

import { FIGHTERS, createFighter, resetFighter } from './fighters.js';
import { updateFighter, separate } from './combat.js';
import { sfx } from './audio.js';

export const ROUND_SECONDS = 60;
const INTRO_FRAMES = 70;
const ROUND_END_FRAMES = 150;

export function createMatch() {
  return {
    phase: 'title', // title | intro | fight | roundEnd | matchEnd
    phaseFrame: 0,
    round: 1,
    timerFrames: ROUND_SECONDS * 60,
    p1: createFighter(FIGHTERS.kara, 480, 1),
    p2: createFighter(FIGHTERS.zeph, 800, -1),
    roundWinner: null,
    matchWinner: null,
    slowmo: 0, // slow-mo frames left after a KO
  };
}

function startRound(m) {
  resetFighter(m.p1, 480, 1);
  resetFighter(m.p2, 800, -1);
  m.timerFrames = ROUND_SECONDS * 60;
  m.roundWinner = null;
  m.phase = 'intro';
  m.phaseFrame = 0;
  m.slowmo = 0;
}

export function startMatch(m) {
  m.round = 1;
  m.p1.roundsWon = 0;
  m.p2.roundsWon = 0;
  m.matchWinner = null;
  startRound(m);
}

function endRound(m, winner) {
  m.roundWinner = winner;
  if (winner) winner.roundsWon++;
  m.phase = 'roundEnd';
  m.phaseFrame = 0;
  if (winner) {
    winner.state = 'win';
    winner.stateFrame = 0;
    m.slowmo = 50;
    sfx.ko();
  } else {
    sfx.round();
  }
}

function endMatch(m, winner) {
  m.matchWinner = winner;
  m.phase = 'matchEnd';
  m.phaseFrame = 0;
}

// One fixed tick. `input` is queued by main.js before this call.
export function updateMatch(m, fx, input) {
  m.phaseFrame++;
  if (m.slowmo > 0) m.slowmo--;

  switch (m.phase) {
    case 'title': {
      // Idle sway on the title screen: fighters stand at attention.
      m.p1.stateFrame++;
      m.p2.stateFrame++;
      if (input.anyPressed(['Enter', 'Space'])) startMatch(m);
      break;
    }
    case 'intro': {
      if (m.phaseFrame === 1) sfx.round();
      if (m.phaseFrame >= INTRO_FRAMES) {
        m.phase = 'fight';
        m.phaseFrame = 0;
      }
      break;
    }
    case 'fight': {
      // Queue this tick's attack presses into the input buffers.
      // (Hitstop is gated in main.js: the loop never calls updateMatch
      // while fx.hitstop > 0, so the simulation freezes on a hit.)
      for (const id of ['jab', 'heavy', 'special']) {
        input.queue(0, id);
        input.queue(1, id);
      }
      const ko1 = updateFighter(m.p1, m.p2, fx, input, 0);
      const ko2 = updateFighter(m.p2, m.p1, fx, input, 1);
      separate(m.p1, m.p2);
      if (ko1 === 'ko' || ko2 === 'ko') {
        const loser = ko1 === 'ko' ? m.p2 : m.p1;
        const winner = loser === m.p1 ? m.p2 : m.p1;
        loser.state = 'ko';
        loser.stateFrame = 0;
        loser.move = null;
        fx.flash = 12;
        endRound(m, winner);
        break;
      }
      if (m.timerFrames > 0) m.timerFrames--;
      if (m.timerFrames <= 0) {
        if (m.p1.hp === m.p2.hp) endRound(m, null);
        else endRound(m, m.p1.hp > m.p2.hp ? m.p1 : m.p2);
      }
      break;
    }
    case 'roundEnd': {
      if (m.phaseFrame >= ROUND_END_FRAMES) {
        if (m.roundWinner && m.roundWinner.roundsWon >= 2) {
          endMatch(m, m.roundWinner);
        } else {
          if (m.roundWinner) m.round++;
          startRound(m);
        }
      }
      break;
    }
    case 'matchEnd': {
      if (input.anyPressed(['KeyR', 'Enter', 'Space'])) startMatch(m);
      break;
    }
  }
}
