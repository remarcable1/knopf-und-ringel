import { LEVEL_COLORS } from '../config.js';
import { app, calm } from '../core/state.js';

export const colorOf = n => app.data.colors[n - 1] || '#888888';

export const isDark = () => document.documentElement.classList.contains('dark');

/* --uiz vergrößert Schrift und Bedienung. --vh und --vw sind die Fenstermaße ohne diese Vergrößerung:
   Safari und Chrome rechnen dvh bei zoom verschieden, deshalb nie dvh direkt benutzen. */
export function setUiz() {
  const w = window.innerWidth || 400,
    h = window.innerHeight || 800,
    tablet = Math.min(w, h) >= 700 ? 1.15 : 1,
    z = Math.max(1, Math.min(([1, 1.12, 1.25][app.data.fs | 0] || 1) * tablet, w / 320)),
    r = document.documentElement.style;
  r.setProperty('--uiz', z.toFixed(3));
  r.setProperty('--vh', (h / z).toFixed(1) + 'px');
  r.setProperty('--vw', (w / z).toFixed(1) + 'px');
}

export function applyTheme() {
  setUiz();
  const dark =
    app.data.theme === 'dark' ||
    (app.data.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.classList.toggle('calm', calm());
  document.documentElement.lang = app.data.lang;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#0b2a3c' : '#0f7f9c';
}

export const lvStyle = i => {
  const L = LEVEL_COLORS[i],
    d = isDark();
  return `--lc:${d ? L.dc : L.c};--lci:${d ? L.dci : L.ci};--ls:${L.s};--lsi:${L.si}`;
};
