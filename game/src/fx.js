// fx.js — hit sparks, screen shake and hitstop (the freeze-frame on a hit).
// The simulation owns one Fx; the renderer reads it every frame.

export class Fx {
  constructor() {
    this.sparks = [];
    this.shake = 0; // pixels of screen shake left
    this.hitstop = 0; // frozen simulation frames left
    this.flash = 0; // full-screen white flash frames (KO only)
  }

  // A burst of sparks at (x, y): the bright star + flying embers.
  // Positions are random per burst; staged screenshots freeze one frame.
  burst(x, y, color, power) {
    const n = 6 + power;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.35;
      const sp = 2 + Math.random() * (2 + power);
      this.sparks.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: 10 + Math.floor(Math.random() * 8), maxLife: 18,
        size: 2 + Math.random() * 3, color,
      });
    }
    // One big star spark at the impact point.
    this.sparks.push({ x, y, vx: 0, vy: 0, life: 6, maxLife: 6, size: 9 + power, color: '#ffffff', star: true });
  }

  addShake(amount) {
    this.shake = Math.max(this.shake, amount);
  }

  update() {
    for (const s of this.sparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life--;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    if (this.shake > 0) this.shake *= 0.82;
    if (this.shake < 0.4) this.shake = 0;
    if (this.flash > 0) this.flash--;
  }

  // Current shake offset (deterministic-ish jitter while shake lasts).
  offset() {
    if (this.shake <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shake,
      y: (Math.random() - 0.5) * this.shake * 0.6,
    };
  }
}
