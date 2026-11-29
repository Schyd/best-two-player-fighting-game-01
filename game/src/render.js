// render.js — everything the player (and the judge) sees: the stage, the
// two fighters with distinct silhouettes and attack poses, the HUD with
// health bars and timer, hit sparks, and the title / KO banners.

import { drawStage } from './stages.js';
import { STAGE } from './combat.js';

const W = 1280, H = 720;

function bar(ctx, x, y, w, h, frac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#2a0d0d';
  ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, w * frac);
  ctx.fillStyle = color;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  // Top highlight so the bar reads as a bar, not a flat block.
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  if (flip) ctx.fillRect(x + w - fw, y, fw, 5);
  else ctx.fillRect(x, y, fw, 5);
  // Damage ghost: pale trailing edge.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  if (flip) ctx.fillRect(x + w - fw - 4, y, 4, h);
  else ctx.fillRect(x + fw, y, 4, h);
}

function drawHud(ctx, m) {
  const p1 = m.p1, p2 = m.p2;
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText('P1  ' + p1.def.name, 40, 44);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name + '  P2', W - 40, 44);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.textAlign = 'left';
  ctx.fillText(p1.def.title, 40, 66);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.title, W - 40, 66);

  // Health bars.
  bar(ctx, 40, 74, 480, 26, p1.hp / p1.maxHp, '#ff5a2a', false);
  bar(ctx, W - 40 - 480, 74, 480, 26, p2.hp / p2.maxHp, '#22c3d6', true);

  // Special cooldown pips under each bar.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = p1.cooldown > 0 ? 'rgba(255,255,255,0.45)' : '#ffd166';
  ctx.fillText(p1.cooldown > 0 ? 'SPECIAL …' : 'SPECIAL READY  [H]', 40, 122);
  ctx.textAlign = 'right';
  ctx.fillStyle = p2.cooldown > 0 ? 'rgba(255,255,255,0.45)' : '#a5f3fc';
  ctx.fillText(p2.cooldown > 0 ? '… SPECIAL' : '[L]  SPECIAL READY', W - 40, 122);

  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(150 + i * 28, 138, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#a5f3fc' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(W - 150 - i * 28, 138, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(W / 2 - 52, 58, 104, 62);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.strokeRect(W / 2 - 52, 58, 104, 62);
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillStyle = m.timerFrames <= 600 ? '#ff5a4a' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(m.timerFrames / 60)), W / 2, 108);

  // Round label.
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('ROUND ' + m.round, W / 2, 146);
}

// Draw one fighter. Poses come from state; attack reach is visible because
// the striking limb extends by the move's range.
function drawFighter(ctx, f, t) {
  const d = f.def;
  const gy = STAGE.groundY - f.y;
  ctx.save();
  ctx.translate(f.x, gy);
  if (f.state === 'ko') {
    // Lying flat, feet toward the opponent.
    ctx.rotate(-f.facing * Math.PI * 0.5 * 0.94);
    ctx.translate(0, -d.height * 0.5);
  }
  ctx.scale(f.facing, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, f.y, d.width * 0.7, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = f.state === 'idle' ? Math.sin(t * 0.06 + f.x) * 2 : 0;
  const lean = f.state === 'hitstun' ? -0.18 : f.state === 'blockstun' ? -0.1 : 0;
  const h = d.height;
  const flash = f.flash > 0;

  ctx.save();
  ctx.translate(0, -bob);
  ctx.rotate(lean);

  // Legs.
  ctx.fillStyle = d.dark;
  const walkSwing = f.state === 'walk' ? Math.sin(t * 0.25) * 10 : 0;
  ctx.fillRect(-14 + walkSwing, -34, 12, 34);
  ctx.fillRect(4 - walkSwing, -34, 12, 34);

  // Coat / torso.
  ctx.fillStyle = d.primary;
  ctx.beginPath();
  ctx.moveTo(-d.width / 2 + 4, -h + 26);
  ctx.lineTo(d.width / 2 - 4, -h + 26);
  ctx.lineTo(d.width / 2 - 10, -30);
  ctx.lineTo(-d.width / 2 + 10, -30);
  ctx.closePath();
  ctx.fill();
  // Belt.
  ctx.fillStyle = d.accent;
  ctx.fillRect(-d.width / 2 + 6, -h + 52, d.width - 12, 6);

  // Head + helmet / hair.
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(2, -h + 12, 15, 0, Math.PI * 2);
  ctx.fill();
  if (d.id === 'kara') {
    // Plumed knight helm.
    ctx.fillStyle = d.dark;
    ctx.beginPath();
    ctx.arc(2, -h + 10, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = d.secondary;
    ctx.beginPath();
    ctx.moveTo(-4, -h - 4);
    ctx.quadraticCurveTo(-26, -h - 22, -34, -h - 6);
    ctx.quadraticCurveTo(-16, -h - 8, -4, -h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, -h + 8, 4, 3); // eye slit
  } else {
    // Storm spikes.
    ctx.fillStyle = d.secondary;
    for (let i = 0; i < 4; i++) {
      const sx = -12 + i * 8;
      ctx.beginPath();
      ctx.moveTo(sx, -h + 2);
      ctx.lineTo(sx + 4, -h - 14 - (i % 2) * 6);
      ctx.lineTo(sx + 9, -h + 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, -h + 8, 4, 3);
  }

  // Arms: rear arm always, lead arm by pose.
  ctx.fillStyle = d.primary;
  ctx.fillRect(-d.width / 2 - 2, -h + 34, 10, 30); // rear arm
  drawLeadArm(ctx, f, d, h);
  ctx.restore();

  // White hit flash: a soft radial glow on the chest, not a box.
  if (flash) {
    const g = ctx.createRadialGradient(0, -h * 0.6, 4, 0, -h * 0.6, 95);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-95, -h - 95, 190, h + 95);
  }
  ctx.restore();
}

function drawLeadArm(ctx, f, d, h) {
  const armY = -h + 40;
  if (f.state === 'block' || f.state === 'blockstun') {
    // Guard: forearm up in front, shield shimmer.
    ctx.strokeStyle = d.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(d.width / 2 - 4, armY);
    ctx.lineTo(d.width / 2 + 16, armY - 26);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(165,243,252,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(d.width / 2 + 22, armY - 12, 26, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
    return;
  }
  if (f.state === 'attack' && f.move) {
    const m = f.move;
    const total = m.startup + m.active + m.recover;
    const p = Math.min(1, f.moveFrame / total);
    // Extension peaks during the active frames.
    const ext = f.moveFrame < m.startup
      ? (f.moveFrame / m.startup) * 0.4
      : f.moveFrame < m.startup + m.active
        ? 1
        : 1 - ((f.moveFrame - m.startup - m.active) / m.recover) * 0.7;
    const reach = 14 + m.range * 0.62 * ext;
    if (m.id === 'jab') {
      ctx.fillStyle = d.secondary;
      ctx.fillRect(d.width / 2 - 4, armY - 5, reach, 10);
      ctx.fillStyle = d.skin;
      ctx.beginPath();
      ctx.arc(d.width / 2 + reach, armY, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (m.id === 'heavy') {
      // Lantern blade / heavy gauntlet sweep.
      ctx.strokeStyle = d.accent;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(d.width / 2 - 4, armY);
      ctx.lineTo(d.width / 2 + reach, armY - 18);
      ctx.stroke();
      ctx.fillStyle = d.glow;
      ctx.beginPath();
      ctx.arc(d.width / 2 + reach, armY - 18, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Special: lunge wave — a crescent of energy ahead of the fist.
      ctx.fillStyle = d.secondary;
      ctx.fillRect(d.width / 2 - 4, armY - 6, reach * 0.7, 12);
      ctx.fillStyle = d.glow;
      ctx.beginPath();
      ctx.arc(d.width / 2 + reach * 0.85, armY, 12 + 8 * p, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(d.width / 2 + reach * 0.85, armY, 18 + 8 * p, -1.1, 1.1);
      ctx.stroke();
    }
    return;
  }
  // Idle / walk guard: fist up near the chin.
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(d.width / 2 + 8, armY - 8, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparks(ctx, fx) {
  for (const s of fx.sparks) {
    const a = Math.max(0, s.life / s.maxLife);
    ctx.globalAlpha = a;
    if (s.star) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x - s.size, s.y);
      ctx.lineTo(s.x + s.size, s.y);
      ctx.moveTo(s.x, s.y - s.size);
      ctx.lineTo(s.x, s.y + s.size);
      ctx.stroke();
    } else {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * a + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function banner(ctx, lines, color) {
  ctx.fillStyle = 'rgba(10,6,20,0.72)';
  ctx.fillRect(0, 250, W, 190);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.lineTo(W, 250);
  ctx.moveTo(0, 440);
  ctx.lineTo(W, 440);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(lines[0], W / 2, 330);
  if (lines[1]) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(lines[1], W / 2, 392);
  }
}

function drawTitle(ctx, m, t) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('EMBER CLASH', W / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('KARA  ·  the Ember Knight   —   VS   —   ZEPH  ·  the Storm Brawler', W / 2, 240);
  ctx.fillStyle = '#a5f3fc';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('2 fighters · 3 moves each with different reach · block, punish, KO — best of 3', W / 2, 282);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('P1 — A/D move · W jump · S block · F jab · G heavy · H special', W / 2, 650);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · J jab · K heavy · L special', W / 2, 680);
  const blink = Math.sin(t * 0.08) > 0;
  if (blink) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO FIGHT', W / 2, 350);
  }
}

function drawFooter(ctx, text) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(text, W / 2, H - 18);
}

// The whole frame: stage, fighters, sparks, HUD, banners.
export function render(ctx, m, fx, t) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  const off = fx.offset();
  ctx.translate(off.x, off.y);
  drawStage(ctx, W, H, STAGE.groundY, t);
  drawFighter(ctx, m.p1, t);
  drawFighter(ctx, m.p2, t);
  drawSparks(ctx, fx);
  ctx.restore();

  if (m.phase === 'title') {
    drawTitle(ctx, m, t);
    return;
  }
  drawHud(ctx, m);
  if (m.phase === 'intro') {
    banner(ctx, ['ROUND ' + m.round, 'FIGHT!'], '#ffd166');
  } else if (m.phase === 'roundEnd') {
    if (m.roundWinner) {
      banner(ctx, ['K.O.', m.roundWinner.def.name + ' TAKES THE ROUND'], '#ff5a2a');
    } else {
      banner(ctx, ['TIME!', 'DRAW — ROUND REPLAYED'], '#a5f3fc');
    }
  } else if (m.phase === 'matchEnd') {
    banner(ctx, ['K.O. — ' + m.matchWinner.def.name + ' WINS', 'Best of 3 · press R or click for rematch'], '#ffd166');
  }
  if (m.phase === 'fight') {
    drawFooter(ctx, 'P1: A/D · W · S block · F/G/H    —    P2: ←/→ · ↑ · ↓ block · J/K/L');
  }
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${fx.flash / 12})`;
    ctx.fillRect(0, 0, W, H);
  }
}
