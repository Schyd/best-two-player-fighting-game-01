// fighters.js — the two original fighters: definitions, stats and spawn state.
// KARA is a tall ember knight; ZEPH is a short storm brawler. No borrowed
// characters, names, art or music: both silhouettes are drawn from scratch.

// One move set, shared by both fighters. What differs per move is reach,
// speed and recovery — the match-up is about reading which range the
// opponent is about to use.
export const MOVES = {
  jab: {
    id: 'jab', name: 'Jab', range: 78, startup: 4, active: 3, recover: 8,
    damage: 5, hitstun: 11, blockstun: 7, hitstop: 3, cooldown: 0, lunge: 0,
  },
  heavy: {
    id: 'heavy', name: 'Heavy', range: 114, startup: 10, active: 4, recover: 18,
    damage: 11, hitstun: 17, blockstun: 11, hitstop: 5, cooldown: 0, lunge: 2,
  },
  special: {
    id: 'special', name: 'Special', range: 182, startup: 14, active: 5, recover: 26,
    damage: 16, hitstun: 23, blockstun: 15, hitstop: 7, cooldown: 240, lunge: 9,
  },
};

export const FIGHTERS = {
  kara: {
    id: 'kara',
    name: 'KARA',
    title: 'the Ember Knight',
    height: 168, width: 56, walkSpeed: 3.4, jumpSpeed: 13.2,
    primary: '#e8491d', secondary: '#ffb347', dark: '#6e1c08',
    accent: '#ffd166', skin: '#f2c89b', glow: '#ff6b35',
  },
  zeph: {
    id: 'zeph',
    name: 'ZEPH',
    title: 'the Storm Brawler',
    height: 134, width: 68, walkSpeed: 3.9, jumpSpeed: 14.2,
    primary: '#0e7c86', secondary: '#4dd0e1', dark: '#07383f',
    accent: '#a5f3fc', skin: '#e8b98a', glow: '#22d3ee',
  },
};

// A fighter's live state. x/y is the feet position; y rises above the
// ground while jumping. state is one of: idle, walk, jump, block, attack,
// hitstun, blockstun, ko, win.
export function createFighter(def, x, facing) {
  return {
    def,
    x, y: 0, vx: 0, vy: 0, facing,
    hp: 100, maxHp: 100,
    state: 'idle', stateFrame: 0,
    move: null, moveFrame: 0, hasHit: false,
    blocking: false, onGround: true,
    roundsWon: 0, cooldown: 0,
    flash: 0, // white hit-flash frames left
  };
}

export function resetFighter(f, x, facing) {
  f.x = x; f.y = 0; f.vx = 0; f.vy = 0; f.facing = facing;
  f.hp = f.maxHp; f.state = 'idle'; f.stateFrame = 0;
  f.move = null; f.moveFrame = 0; f.hasHit = false;
  f.blocking = false; f.onGround = true; f.cooldown = 0; f.flash = 0;
}
