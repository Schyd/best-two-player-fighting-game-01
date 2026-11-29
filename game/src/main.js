// main.js — bootstrap and the fixed-timestep game loop (1/60 s).
// Shot mode (?shot=...) freezes the staged scene for screenshots.

import { createMatch, updateMatch, startMatch } from './match.js';
import { render } from './render.js';
import { Fx } from './fx.js';
import { Input } from './input.js';
import { stageShot } from './shots.js';
import { unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const match = createMatch();
const fx = new Fx();
const input = new Input();
input.attach();

const shot = stageShot(match, fx, window.location.search);
const SHOT_T = 120; // frozen clock for staged scenes (keeps the bob still)

let t = 0; // render clock (frames)
let acc = 0;
let last = performance.now();

canvas.addEventListener('pointerdown', () => {
  unlockAudio();
  if (match.phase === 'title') startMatch(match);
  else if (match.phase === 'matchEnd') startMatch(match);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Enter' || e.code === 'Space') unlockAudio();
});

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(100, now - last);
  last = now;
  t++;

  if (shot) {
    // Frozen staged scene: render the same frame every time.
    render(ctx, match, fx, SHOT_T);
    if (!window.__shotReady) window.__shotReady = true;
    return;
  }

  acc += dt;
  const step = 1000 / 60;
  let guard = 0;
  while (acc >= step && guard < 5) {
    acc -= step;
    guard++;
    if (fx.hitstop <= 0) updateMatch(match, fx, input);
    else fx.hitstop--;
    input.endTick();
  }
  fx.update();
  render(ctx, match, fx, t);
}

requestAnimationFrame(frame);
