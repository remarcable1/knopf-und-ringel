export const APP_VERSION = '1.2';

/* Der Name des Spiels. Er steht nur hier. "npm run release" trägt ihn auch in index.html und das Manifest ein. */
export const NAME = {
  de: 'Knopf & Ringel',
  en: 'Button & Ringlet',
  fr: 'Bouton & Annelle',
  es: 'Botón y Anilla',
};

/* Link zu den 3D-Druckdateien auf MakerWorld. Leer = wird nirgends angezeigt. */
export const MW_URL = '';

/* Bitmuster der zehn Riegel, gelesen vom Ende mit Zahl und Zeichen: 1 = Knopf, 0 = Ring.
   Erst die Seite mit dem Kreis, dann die mit dem Dreieck. Nicht ändern: Daran hängen alle 105 Aufgaben. */
export const RODS = {
  1: ['11011', '10011'],
  2: ['00111', '01011'],
  3: ['10001', '00010'],
  4: ['01010', '00101'],
  5: ['10101', '01001'],
  6: ['11111', '00001'],
  7: ['00110', '01101'],
  8: ['01111', '10111'],
  9: ['01110', '00011'],
  10: ['00100', '00000'],
};

/* Farben wie in den Druckdateien der Truhe */
export const DEF_COLORS = [
  '#e8402f',
  '#f6c928',
  '#2f80ed',
  '#2fa65a',
  '#e84a9a',
  '#f28c28',
  '#8b5cf6',
  '#5b6472',
  '#f4f1ea',
  '#22b8c4',
];

export const PALETTE = DEF_COLORS.concat(['#111111', '#8d6e63', '#7cb342', '#90a4ae', '#c2185b', '#3949ab']);

/* Farben der fünf Inseln: kräftig, Schrift darauf, hell, Schrift darauf, dunkel, Schrift darauf */
export const LEVEL_COLORS = [
  { s: '#e09a12', si: '#2a1a00', c: '#ffedc2', ci: '#4a3000', dc: '#3d2f10', dci: '#ffe6ad' },
  { s: '#2c9a5b', si: '#fff', c: '#d3f1dc', ci: '#0c3d22', dc: '#143a26', dci: '#c9f2d8' },
  { s: '#3d7fc4', si: '#fff', c: '#d8e8fa', ci: '#10305a', dc: '#17304f', dci: '#d3e4ff' },
  { s: '#dc4b2c', si: '#fff', c: '#ffdccf', ci: '#5a1a0c', dc: '#4a2014', dci: '#ffd8ce' },
  { s: '#7a4fd0', si: '#fff', c: '#e6dcff', ci: '#2b1466', dc: '#2e2058', dci: '#e4daff' },
];

export const LANGS = ['de', 'en', 'fr', 'es'];

export const KEY = 'schatztruhe1';

export const REDUCED_MOTION =
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

export const TABS = ['home', 'bars', 'rules'];
