import { REDUCED_MOTION } from '../config.js';
import { app } from '../core/state.js';

export let toastTimer = null;

export function toast(m) {
  const el = document.getElementById('toast');
  el.textContent = m;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 3200);
}

export function confetti() {
  if (REDUCED_MOTION) return;
  let f = document.getElementById('fx');
  if (f) f.remove();
  f = document.createElement('div');
  f.id = 'fx';
  f.innerHTML = Array.from(
    { length: 30 },
    (_, i) =>
      `<i style="left:${Math.round(Math.random() * 96)}%;background:${app.data.colors[i % 10]};--r:${Math.round(Math.random() * 720 - 360)}deg;animation-delay:${(Math.random() * 0.5).toFixed(2)}s;height:${22 + Math.round(Math.random() * 20)}px"></i>`,
  ).join('');
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 2800);
}
