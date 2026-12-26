import { CARD_PRINT, CARD_PRINT_MAX, DEF_COLORS, KEY, LANGS } from '../config.js';

export function load() {
  let s = null;
  try {
    s = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  if (!s || !Array.isArray(s.players))
    s = { v: 1, lang: null, theme: 'auto', sound: true, haptic: true, players: [], active: null };
  return normalize(s);
}

/** Repariert unvollständige oder beschädigte Spielstände. */
export function normalize(s) {
  const hex = c => /^#[0-9a-f]{6}$/i.test(c || '');
  if (!Array.isArray(s.colors) || s.colors.length !== 10 || !s.colors.every(hex))
    s.colors = DEF_COLORS.slice();
  if (!LANGS.includes(s.lang)) {
    const l = String(navigator.language || 'en')
      .slice(0, 2)
      .toLowerCase();
    s.lang = LANGS.includes(l) ? l : 'en';
  }
  if (!['auto', 'light', 'dark'].includes(s.theme)) s.theme = 'auto';
  s.motion = s.motion !== false;
  const fix = s.cardPrint && typeof s.cardPrint === 'object' ? s.cardPrint : {};
  s.cardPrint = { ...CARD_PRINT };
  for (const k of ['front_x_mm', 'front_y_mm', 'back_x_mm', 'back_y_mm'])
    if (Number.isFinite(fix[k])) s.cardPrint[k] = Math.max(-CARD_PRINT_MAX, Math.min(CARD_PRINT_MAX, fix[k]));
  if (['long', 'short'].includes(fix.flip_edge)) s.cardPrint.flip_edge = fix.flip_edge;
  if (s.lid !== 'flat') s.lid = 'arch';
  if (typeof s.drawer !== 'boolean') s.drawer = s.players.some(p => p && p.secret) ? true : null;
  s.players = s.players.filter(p => p && p.id && typeof p.name === 'string');
  s.players.forEach(p => {
    p.done = p.done && typeof p.done === 'object' ? p.done : {};
    p.task = p.task && typeof p.task === 'object' ? p.task : {};
    p.av = p.av | 0;
  });
  if (!s.players.some(p => p.id === s.active)) s.active = s.players.length ? s.players[0].id : null;
  return s;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(app.data));
  } catch (e) {}
}

/** Bewegte Bilder sind ausgeschaltet (Einstellungen). */
export const calm = () => !app.data.motion;

export const player = () => app.data.players.find(p => p.id === app.data.active) || app.data.players[0];

/** Zwischenstand einer Aufgabe: setup, clear, duo, help, wrong, lay. */
export const taskState = t => (player().task[t.id] = player().task[t.id] || {});

/** Alles, was nur für die gerade offene Aufgabe gilt. */
export const freshUi = () => ({
  hl: null,
  pair: null,
  entry: false,
  clash: null,
  bad: null,
  opened: false,
  anim: null,
});

/** Gemeinsamer Zustand der App. data wird gespeichert, alles andere gilt nur bis zum Schließen. */
export const app = {
  data: load(),
  route: { view: 'home' },
  ui: freshUi(),
  form: { av: 0 },
  sides: {},
  sharedTask: 0,
  just: null,
  backup: null,
  restore: null,
  camera: null,
  adjust: null,
  mix: null,
  photo: null,
  shareImage: null,
};
