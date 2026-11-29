// input.js — keyboard input for two players on one keyboard, with a small
// input buffer so an attack pressed a few frames early still comes out.
// P1: A/D move, W jump, S block, F jab, G heavy, H special.
// P2: arrows move/jump/block, J jab, K heavy, L special.

export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
};

export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'KeyJ', heavy: 'KeyK', special: 'KeyL',
};

const BUFFER_FRAMES = 8; // an attack pressed up to 8 frames early still comes out

export class Input {
  constructor() {
    this.down = new Set(); // codes held right now
    this.pressed = new Set(); // codes pressed since last tick (edge)
    this.buffers = [new Map(), new Map()]; // per-player action -> frames left
    this._onDown = (e) => {
      if (e.repeat) return;
      this.down.add(e.code);
      this.pressed.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    };
    this._onUp = (e) => this.down.delete(e.code);
    this._onBlur = () => { this.down.clear(); this.pressed.clear(); };
  }

  attach() {
    window.addEventListener('keydown', this._onDown);
    window.addEventListener('keyup', this._onUp);
    window.addEventListener('blur', this._onBlur);
  }

  // Called once per fixed tick, after the game has read this tick's edges.
  endTick() {
    this.pressed.clear();
    for (const buf of this.buffers) {
      for (const [action, frames] of buf) {
        if (frames <= 1) buf.delete(action);
        else buf.set(action, frames - 1);
      }
    }
  }

  held(player, action) {
    const keys = player === 0 ? P1_KEYS : P2_KEYS;
    return this.down.has(keys[action]);
  }

  // Edge press this tick, or a buffered press still alive: queue the action.
  queue(player, action) {
    const keys = player === 0 ? P1_KEYS : P2_KEYS;
    if (this.pressed.has(keys[action])) {
      this.buffers[player].set(action, BUFFER_FRAMES);
    }
  }

  takeBuffered(player, action) {
    if (this.buffers[player].has(action)) {
      this.buffers[player].delete(action);
      return true;
    }
    return false;
  }

  anyPressed(codes) {
    return codes.some((c) => this.pressed.has(c));
  }
}
