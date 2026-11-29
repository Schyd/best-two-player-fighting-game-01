// stages.js — the Floating Lantern Arena: an original dusk stage drawn with
// canvas gradients and shapes. Nothing here fights the sprites: the
// background stays dark and calm, the floor line is crisp.

export function drawStage(ctx, w, h, groundY, t) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#160b2e');
  sky.addColorStop(0.55, '#3b1d4e');
  sky.addColorStop(0.85, '#8a3b4a');
  sky.addColorStop(1, '#c65a3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY + 2);

  // Low moon, kept clear of the rooftop line and the HUD.
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(556, 62, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,184,0.18)';
  ctx.beginPath();
  ctx.arc(556, 62, 46, 0, Math.PI * 2);
  ctx.fill();

  // Distant rooftops, two depths.
  ctx.fillStyle = '#241338';
  drawRooftops(ctx, groundY, 0.55, 150, '#241338');
  ctx.fillStyle = '#1b0e2c';
  drawRooftops(ctx, groundY, 0.8, 260, '#1b0e2c');

  // Floating paper lanterns, gently bobbing, warm glow.
  const lanterns = [
    { x: 120, y: 150, r: 16, c: '#ff9d45' },
    { x: 330, y: 100, r: 12, c: '#ffb347' },
    { x: 560, y: 170, r: 14, c: '#ff7e3d' },
    { x: 780, y: 110, r: 12, c: '#ff9d45' },
    { x: 1000, y: 160, r: 16, c: '#ffb347' },
    { x: 1150, y: 200, r: 11, c: '#ff7e3d' },
  ];
  for (const [i, L] of lanterns.entries()) {
    const bob = Math.sin(t * 0.02 + i * 1.7) * 6;
    const glow = ctx.createRadialGradient(L.x, L.y + bob, 2, L.x, L.y + bob, L.r * 3);
    glow.addColorStop(0, 'rgba(255,157,69,0.35)');
    glow.addColorStop(1, 'rgba(255,157,69,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(L.x - L.r * 3, L.y + bob - L.r * 3, L.r * 6, L.r * 6);
    ctx.fillStyle = L.c;
    ctx.beginPath();
    ctx.ellipse(L.x, L.y + bob, L.r * 0.7, L.r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(L.x - L.r * 0.7, L.y + bob - 2, L.r * 1.4, 3);
    ctx.strokeStyle = 'rgba(255,200,120,0.6)';
    ctx.beginPath();
    ctx.moveTo(L.x, L.y + bob - L.r);
    ctx.lineTo(L.x, L.y + bob - L.r - 26);
    ctx.stroke();
  }

  // Arena floor: dark planks with a warm edge line.
  const floor = ctx.createLinearGradient(0, groundY, 0, h);
  floor.addColorStop(0, '#3a2417');
  floor.addColorStop(0.12, '#2c1a10');
  floor.addColorStop(1, '#170d08');
  ctx.fillStyle = floor;
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = 'rgba(255,179,71,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let x = 80; x < w; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, groundY + 4);
    ctx.lineTo(x - 18, h);
    ctx.stroke();
  }
  // Center emblem on the floor.
  ctx.strokeStyle = 'rgba(255,179,71,0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w / 2, groundY + 58, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, groundY + 58, 30, 0, Math.PI * 2);
  ctx.stroke();
}

function drawRooftops(ctx, groundY, scale, baseY, color) {
  ctx.fillStyle = color;
  const roofs = [
    { x: 0, w: 220, h: 90 }, { x: 190, w: 260, h: 130 }, { x: 430, w: 200, h: 80 },
    { x: 610, w: 280, h: 140 }, { x: 860, w: 220, h: 95 }, { x: 1050, w: 260, h: 70 },
  ];
  for (const r of roofs) {
    const top = baseY - r.h * scale;
    ctx.fillRect(r.x, top + 26, r.w, baseY - top);
    // Up-turned roof ridge.
    ctx.beginPath();
    ctx.moveTo(r.x - 12, top + 30);
    ctx.quadraticCurveTo(r.x + r.w / 2, top - 14, r.x + r.w + 12, top + 30);
    ctx.lineTo(r.x + r.w, top + 30);
    ctx.lineTo(r.x, top + 30);
    ctx.closePath();
    ctx.fill();
  }
}
