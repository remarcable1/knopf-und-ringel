export const APP_VERSION = '1.5.1';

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

/*
 * Druckkorrektur für die Schatzkarten, in Millimetern. Zuerst steht der Kartenblock genau in der Mitte des
 * A4-Blatts, dann wird er um diese Werte verschoben. Es wird nichts vergrößert oder verkleinert.
 *
 * Die Werte gelten in der Ansicht der Seite, also so, wie man sie im PDF-Programm oder in der Druckvorschau
 * hochkant vor sich sieht: x > 0 nach rechts, x < 0 nach links, y > 0 nach unten, y < 0 nach oben.
 * Achtung: Es sind keine PDF-Koordinaten, dort zeigt y nach oben.
 *
 * front = Vorderseiten (Seite 1, 3, 5 ...), back = Rückseiten (Seite 2, 4, 6 ...).
 * flip_edge = Kante, an der der Drucker das Blatt wendet: 'long' (lang) oder 'short' (kurz). Bei 'short' wird die
 * fertig verschobene Rückseite um 180 Grad gedreht. Die Verschiebung dreht sich also mit: back_x_mm = -2 heißt
 * auf dem Papier dieselbe Richtung wie bei 'long', in der Vorschau sieht man sie dann nach rechts.
 *
 * Hier steht die neutrale Einstellung für alle. Jedes Gerät merkt sich seine eigene (Zum Ausdrucken,
 * „Druck verrutscht?“). Beispiel, an einem echten Drucker ausgemessen: front_x_mm -6, back_x_mm -2.
 */
export const CARD_PRINT = {
  front_x_mm: 0,
  front_y_mm: 0,
  back_x_mm: 0,
  back_y_mm: 0,
  flip_edge: 'long',
};

/* Weiter geht es nicht, sonst wird der Rand abgeschnitten */
export const CARD_PRINT_MAX = 10;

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

export const TABS = ['home', 'bars', 'rules'];
