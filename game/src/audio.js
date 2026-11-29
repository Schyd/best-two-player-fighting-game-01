// audio.js — synthesized sound effects with WebAudio, no audio assets.
// Everything is oscillators + filtered noise, created lazily on the first
// user gesture so the game stays silent (and error-free) in screenshots
// and in any browser without audio. All failures are swallowed: sound is
// cosmetic and must never break the game loop.

let ctx = null;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function tone(freq, dur, type, vol, slideTo) {
  const c = ensure();
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  } catch { /* audio is cosmetic; never break the game */ }
}

function noise(dur, vol, filterFreq) {
  const c = ensure();
  if (!c) return;
  try {
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = filterFreq; f.Q.value = 0.8;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  } catch { /* cosmetic */ }
}

export const sfx = {
  swing() { noise(0.09, 0.25, 1800); },
  hit(power) {
    tone(power >= 16 ? 70 : 110, 0.14, 'square', 0.3, 45);
    noise(0.08, 0.35, 900);
  },
  block() { tone(420, 0.08, 'triangle', 0.25, 300); noise(0.05, 0.15, 3200); },
  jump() { tone(280, 0.12, 'sine', 0.12, 520); },
  round() { tone(523, 0.12, 'square', 0.2); tone(784, 0.2, 'square', 0.2); },
  ko() {
    tone(160, 0.5, 'sawtooth', 0.3, 40);
    noise(0.4, 0.4, 300);
  },
};
