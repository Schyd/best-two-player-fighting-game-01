// combat.js — the fight simulation: movement, jumps, blocks, attacks,
// hitboxes, hitstun/blockstun, pushback and the hitstop freeze.
// One fixed tick = 1/60 s. Pure logic; drawing lives in render.js.

import { MOVES } from './fighters.js';
import { sfx } from './audio.js';

export const STAGE = {
  width: 1280, height: 720, groundY: 600,
  leftWall: 40, rightWall: 1240, gravity: 0.85,
};

function setState(f, state) {
  f.state = state;
  f.stateFrame = 0;
}

export function startMove(f, moveId) {
  const move = MOVES[moveId];
  if (!move) return false;
  if (f.state === 'attack' || f.state === 'hitstun' || f.state === 'blockstun' || f.state === 'ko') return false;
  if (move.cooldown > 0 && f.cooldown > 0) return false;
  if (!f.onGround) return false;
  f.move = move;
  f.moveFrame = 0;
  f.hasHit = false;
  f.vx = move.lunge * f.facing;
  if (move.cooldown > 0) f.cooldown = move.cooldown;
  setState(f, 'attack');
  sfx.swing();
  return true;
}

// The attack's hitbox this tick, or null outside the active frames.
export function attackHitbox(f) {
  if (f.state !== 'attack' || !f.move) return null;
  const m = f.move;
  if (f.moveFrame < m.startup || f.moveFrame >= m.startup + m.active) return null;
  const reach = m.range + (f.def.id === 'kara' ? 6 : 0);
  const front = f.x + f.facing * (f.def.width / 2);
  const x0 = f.facing > 0 ? front : front - reach;
  return { x: x0, y: STAGE.groundY - f.def.height - 6, w: reach, h: f.def.height - 10 };
}

function hurtbox(f) {
  const h = f.state === 'ko' ? 34 : f.def.height;
  return { x: f.x - f.def.width / 2, y: STAGE.groundY - f.y - h, w: f.def.width, h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function applyHit(att, def, fx) {
  const m = att.move;
  const blocked = def.state === 'block' && def.onGround && def.facing === -att.facing;
  const hx = def.x - att.facing * (def.def.width / 2);
  const hy = STAGE.groundY - def.y - def.def.height * 0.6;
  if (blocked) {
    setState(def, 'blockstun');
    def.stateFrame = 0;
    def.vx = att.facing * 3.5;
    fx.burst(hx, hy, '#7dd3fc', 2);
    fx.addShake(2);
    sfx.block();
    return { blocked: true, damage: 0, ko: false };
  }
  def.hp = Math.max(0, def.hp - m.damage);
  def.flash = 5;
  def.vx = att.facing * (4 + m.damage * 0.25);
  if (def.state === 'attack') { def.move = null; } // a hit interrupts a startup attack
  setState(def, 'hitstun');
  fx.burst(hx, hy, att.def.glow, m.damage >= 16 ? 5 : 3);
  fx.addShake(m.damage >= 16 ? 9 : m.damage >= 11 ? 6 : 3);
  fx.hitstop = Math.max(fx.hitstop, m.hitstop);
  sfx.hit(m.damage);
  return { blocked: false, damage: m.damage, ko: def.hp <= 0 };
}

// One tick of one fighter. `foe` is the opponent; `fx` carries sparks,
// shake and hitstop. Returns 'ko' when this fighter's hit KO'd the foe.
export function updateFighter(f, foe, fx, input, player) {
  f.stateFrame++;
  if (f.flash > 0) f.flash--;
  if (f.cooldown > 0) f.cooldown--;

  // Stun states: slide back with decaying speed, then recover.
  if (f.state === 'hitstun' || f.state === 'blockstun') {
    const limit = f._stunFrames || 11;
    f.vx *= 0.8;
    if (f.stateFrame >= limit) setState(f, 'idle');
  } else if (f.state === 'attack' && f.move) {
    f.moveFrame++;
    const m = f.move;
    if (!f.hasHit) {
      const hb = attackHitbox(f);
      if (hb && overlaps(hb, hurtbox(foe)) && foe.state !== 'ko') {
        f.hasHit = true;
        const res = applyHit(f, foe, fx);
        if (res.blocked) foe._stunFrames = m.blockstun;
        else foe._stunFrames = m.hitstun;
        if (res.ko) return 'ko';
      }
    }
    if (f.moveFrame >= m.startup + m.active + m.recover) {
      f.move = null;
      f.vx = 0;
      setState(f, 'idle');
    }
  } else if (f.state === 'ko' || f.state === 'win') {
    // Down or celebrating: no input.
  } else {
    // Free states: idle / walk / jump / block.
    const faceFoe = foe.x >= f.x ? 1 : -1;
    if (f.onGround) f.facing = faceFoe;

    const wantBlock = input.held(player, 'block');
    if (wantBlock && f.onGround) {
      if (f.state !== 'block') setState(f, 'block');
      f.vx = 0;
      f.blocking = true;
    } else {
      f.blocking = false;
      if (f.state === 'block') setState(f, 'idle');
      const dir = (input.held(player, 'right') ? 1 : 0) - (input.held(player, 'left') ? 1 : 0);
      if (dir !== 0 && f.onGround) {
        f.vx = dir * f.def.walkSpeed;
        if (f.state !== 'walk') setState(f, 'walk');
      } else if (f.onGround) {
        f.vx = 0;
        if (f.state === 'walk') setState(f, 'idle');
      }
      if (input.pressed.has((player === 0 ? 'KeyW' : 'ArrowUp')) && f.onGround) {
        f.vy = -f.def.jumpSpeed;
        f.onGround = false;
        setState(f, 'jump');
        sfx.jump();
      }
    }

    // Buffered attacks come out the moment the fighter is free.
    for (const id of ['jab', 'heavy', 'special']) {
      if (input.takeBuffered(player, id)) {
        if (startMove(f, id)) break;
      }
    }
  }

  // Gravity + ground.
  if (!f.onGround) {
    f.vy += STAGE.gravity;
    f.y += f.vy;
    if (f.y <= 0) {
      f.y = 0; f.vy = 0; f.onGround = true;
      if (f.state === 'jump') setState(f, 'idle');
    }
  }

  // Move, then keep fighters inside the arena and apart.
  f.x += f.vx;
  if (f.state === 'attack' && f.move) f.vx *= 0.86; // lunge decays
  const half = f.def.width / 2;
  f.x = Math.max(STAGE.leftWall + half, Math.min(STAGE.rightWall - half, f.x));
  return null;
}

// Push two overlapping fighters apart so they never stand inside each other.
export function separate(a, b) {
  const minGap = (a.def.width + b.def.width) / 2 + 2;
  const gap = b.x - a.x;
  if (Math.abs(gap) < minGap) {
    const push = (minGap - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    a.x -= push * dir;
    b.x += push * dir;
    a.x = Math.max(STAGE.leftWall + a.def.width / 2, Math.min(STAGE.rightWall - a.def.width / 2, a.x));
    b.x = Math.max(STAGE.leftWall + b.def.width / 2, Math.min(STAGE.rightWall - b.def.width / 2, b.x));
  }
}
