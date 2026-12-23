import { RODS } from '../config.js';
import { glow, luminance, shade } from '../lib/color.js';
import { colorOf } from '../ui/theme.js';

/* Alle Maße in Millimetern, wie in den Druckdateien: Raster 22, Riegel 130 x 19,4, Knopf 8, Ring 15 / 10,4.
   Nur Zahl und Zeichen sind etwas größer und sitzen etwas weiter außen als am echten Riegel (dort Mitte 54,8), damit man sie auf dem Handy lesen kann. */
export const PITCH = 22;
export const BAR = { l: 130, w: 19.4, knob: 4, ring: 7.5, hole: 5.2 };

const field = i => (i - 2) * PITCH;

/** Auf sehr dunklen Riegeln muss der Ring heller werden, sonst sieht man ihn nicht. */
const tones = color => {
  const dark = luminance(color) < 70;
  return {
    edge: shade(color, dark ? 0.35 : 0.32),
    light: glow(color, dark ? 0.32 : 0.45),
    rim: glow(color, dark ? 0.2 : 0.22),
    hole: dark ? '#000' : shade(color, 0.58),
    ink: luminance(color) >= 150 ? '#2a1c10' : '#fff',
  };
};

export const knob = (x, y, c, t = tones(c)) =>
  `<circle cx="${x + 1.1}" cy="${y + 1.5}" r="4.9" fill="#000" fill-opacity=".28"/><circle cx="${x}" cy="${y}" r="4.7" fill="${t.edge}"/><circle cx="${x - 0.3}" cy="${y - 0.4}" r="3.9" fill="${t.rim}"/><circle cx="${x - 0.9}" cy="${y - 1.1}" r="2" fill="${t.light}"/>`;

export const ring = (x, y, c, t = tones(c)) =>
  `<circle cx="${x + 0.8}" cy="${y + 1.2}" r="7.9" fill="#000" fill-opacity=".22"/><circle cx="${x}" cy="${y}" r="7.7" fill="${t.edge}"/><circle cx="${x - 0.2}" cy="${y - 0.3}" r="7" fill="${t.light}"/><circle cx="${x}" cy="${y}" r="5.4" fill="${t.hole}"/><path d="M${x - 4.4} ${y + 1.6}A4.7 4.7 0 0 0 ${x + 4} ${y + 2.4}" fill="none" stroke="${c}" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`;

/**
 * Das Zeichen der Seite sitzt am einen Ende (dort beginnt das Muster), die Zahl am anderen.
 * 6 und 9 haben einen Strich darunter, damit man sie nicht verwechselt.
 */
function mark(rod, side, t) {
  const sign =
      side === 0
        ? `<circle cx="-58.2" r="2.9" fill="none" stroke="${t.ink}" stroke-width="2"/>`
        : `<path d="M-61.9 0L-54.8 -3.9V3.9Z" fill="${t.ink}"/>`,
    line =
      rod === 6 || rod === 9
        ? `<path d="M55.3 6.4H61.3" stroke="${t.ink}" stroke-width="1.5" stroke-linecap="round"/>`
        : '',
    y = line ? 3 : rod > 9 ? 2.7 : 3.9;
  return `${sign}<text x="58.3" y="${y}" font-size="${rod > 9 ? 7.4 : 10.6}" fill="${t.ink}">${rod}</text>${line}`;
}

/** Ein Riegel, liegend, Mitte bei 0/0, Zeichen links, Zahl rechts. */
export function bar(rod, side, extra = '', flat = false) {
  const c = colorOf(rod),
    t = tones(c),
    { l, w } = BAR;
  const studs = [...RODS[rod][side]]
    .map((b, i) => (flat ? base(b, field(i), t) : (b === '1' ? knob : ring)(field(i), 0, c, t)))
    .join('');
  return `<g class="bar"><rect x="${-l / 2 + 0.8}" y="${-w / 2 + 1.4}" width="${l}" height="${w}" rx="2.4" fill="#000" fill-opacity=".3"/><rect x="${-l / 2}" y="${-w / 2}" width="${l}" height="${w}" rx="2.4" fill="${c}" stroke="${t.edge}" stroke-width=".8"/><path d="M${-l / 2 + 2.6} ${-w / 2 + 1.3}H${l / 2 - 2.6}" stroke="${t.light}" stroke-width="1" stroke-linecap="round" opacity=".8"/>${studs}${mark(rod, side, t)}${extra}</g>`;
}

/** Boden unter einem erhabenen Knopf oder Ring: nur der weiche Schatten, der Rest kommt aus studs(). */
const base = (b, x, t) =>
  b === '1'
    ? `<circle cx="${x + 1}" cy="1.4" r="5.4" fill="#000" fill-opacity=".25"/>`
    : `<circle cx="${x + 0.9}" cy="1.3" r="8.6" fill="#000" fill-opacity=".22"/><circle cx="${x}" r="5.6" fill="${t.edge}"/>`;

/** Knöpfe und Ringe in einer Höhe, für die schräge Ansicht. level: 0 = unten, 1 = oberer Rand. */
export function studs(rod, side, level) {
  const c = colorOf(rod),
    t = tones(c),
    wall = level < 0.4 ? t.edge : shade(c, 0.14 * (1 - level) + 0.06);
  return [...RODS[rod][side]]
    .map((b, i) => {
      const x = field(i),
        top = level === 1;
      if (b === '1')
        return `<circle cx="${x}" r="4.3" fill="${top ? t.rim : wall}"/>${top ? `<circle cx="${x - 0.9}" cy="-1" r="1.9" fill="${t.light}"/>` : ''}`;
      return `<circle cx="${x}" r="6.4" fill="none" stroke="${top ? t.rim : wall}" stroke-width="${top ? 2.3 : 2.9}"/>${top ? `<path d="M${x - 6.2} 1.6A6.4 6.4 0 0 1 ${x + 1.6} -6.2" fill="none" stroke="${t.light}" stroke-width="1.3" stroke-linecap="round"/>` : ''}`;
    })
    .join('');
}

/** Einzelner Riegel als Bild. turn: Drehung in Grad (0 = Zeichen links, 90 = Zeichen oben). */
export function barPicture(rod, side, turn = 0) {
  const flat = turn % 180 === 0,
    box = flat ? '-67 -12 134 24' : '-12 -67 24 134';
  return `<svg class="barpic${flat ? '' : ' up'}" viewBox="${box}" aria-hidden="true"><g transform="rotate(${turn})">${bar(rod, side)}</g></svg>`;
}
