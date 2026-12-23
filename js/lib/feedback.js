import { app } from '../core/state.js';

export let AC = null;

export function tone(f, d, type, v, when) {
  if (!app.data.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(),
      g = AC.createGain(),
      t0 = AC.currentTime + (when || 0);
    o.type = type || 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(v || 0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g);
    g.connect(AC.destination);
    o.start(t0);
    o.stop(t0 + d + 0.02);
  } catch (e) {}
}

export const sfx = {
  tap: () => tone(540, 0.05, 'triangle', 0.04),
  place: () => {
    tone(260, 0.1, 'triangle', 0.07);
    tone(390, 0.08, 'triangle', 0.04, 0.05);
  },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.07, i * 0.1)),
  step: () => tone(660, 0.12, 'triangle', 0.06),
  close: () => {
    tone(120, 0.16, 'triangle', 0.13, 0.62);
    tone(75, 0.22, 'sine', 0.13, 0.64);
    tone(1150, 0.05, 'square', 0.02, 0.7);
  },
  coins: n => {
    [0, 1, 2].slice(0, n).forEach(i => tone([880, 1175, 1568][i], 0.4, 'sine', 0.06, 0.95 + i * 0.14));
  },
  fanfare: w => {
    [
      [523, 0],
      [659, 0.13],
      [784, 0.26],
      [1047, 0.42],
    ].forEach(([f, d]) => tone(f, 0.34, 'triangle', 0.075, w + d));
    [523, 659, 784, 1047].forEach(f => tone(f, 0.9, 'sine', 0.04, w + 0.62));
  },
  turn: () => {
    tone(330, 0.16, 'sine', 0.05);
    tone(495, 0.2, 'sine', 0.045, 0.09);
  },
  no: () => {
    tone(233, 0.16, 'sine', 0.09);
    tone(185, 0.22, 'sine', 0.09, 0.13);
  },
};

export const buzz = ms => {
  if (app.data.haptic && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch (e) {}
};
