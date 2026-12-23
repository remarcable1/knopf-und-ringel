import { pat } from '../core/progress.js';
import { t } from '../i18n/index.js';
import { ink } from '../lib/color.js';
import { esc } from '../lib/text.js';
import { colorOf } from '../ui/theme.js';
import { BAR, PITCH, bar, studs } from './bar.js';

/* Die aufgeklappte Truhe von vorn gesehen, in Millimetern: unten der Kasten, darüber der Deckel.
   Reihe 1 liegt in beiden Hälften am Scharnier, Platz 1 im Deckel ist links. So sieht es auch am Tisch aus. */
const HINGE = -68.3;
const VIEW = { box: [-82, HINGE, 164, 150.3], lid: [-82, -214, 164, 145.7], all: [-82, -214, 164, 296] };
const LID_MID = 2 * HINGE;

export const rowY = r => (r - 2) * PITCH;
export const colX = c => (c - 2) * PITCH;
const lidY = r => LID_MID - rowY(r);

export const INSIDE = './assets/img/inside.webp';

/** Schlichte Truhe für den Druck: gestochen scharf und mit wenig Tinte. */
const PLAIN = `<g stroke="#8a5a34" stroke-width="1.6"><rect x="-71" y="-208" width="142" height="139" rx="4" fill="#f3e2c8"/><rect x="-71" y="-68" width="142" height="141" rx="4" fill="#ead2ae"/><path d="M-44 -68.500h18M26 -68.500h18" stroke="#c9952a" stroke-width="4"/><rect x="-11" y="71" width="22" height="8" rx="3" fill="#e8b93f" stroke="#a87a1c"/></g>`;

/** Wo ein Feld (Reihe r, Platz c) im Kasten und im Deckel sitzt. */
const spot = (half, r, c) => [colX(c), half === 'box' ? rowY(r) : lidY(r)];

const place = s =>
  s.ax === 'H'
    ? `translate(0 ${rowY(s.pos)}) rotate(${s.flip ? 180 : 0})`
    : `translate(${colX(s.pos)} ${LID_MID}) rotate(${s.flip ? 90 : -90})`;

/** Welchen Winkel hat das Bild eines Riegels, so wie er an diesem Platz liegt? */
export const turnOf = s => (s.ax === 'H' ? (s.flip ? 180 : 0) : s.flip ? 90 : 270);

const inHalf = (half, ax) => half === 'all' || (half === 'box') === (ax === 'H');

function emptySlot(k, { tap, hl, ask }) {
  const v = k[0] === 'V',
    pos = +k[1],
    at = v ? `translate(${colX(pos)} ${LID_MID})` : `translate(0 ${rowY(pos)})`,
    { l, w } = BAR,
    [W, H] = v ? [w, l] : [l, w],
    label = esc(t(v ? 'col' : 'row', { n: pos + 1 }));
  return `<g class="slot${hl === k ? ' hl' : ''}" transform="${at}"${tap ? ` data-act="slot" data-k="${k}" role="button" tabindex="0" aria-label="${label}"` : ''}><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="3"/>${ask ? `<text y="4" font-size="12">?</text>` : ''}</g>`;
}

/** Erster Tipp: Man weiß nur, welcher Riegel hierhin gehört, aber nicht, wie herum. */
function knownRod(s, tap, hl) {
  const { l, w } = BAR,
    c = colorOf(s.rod),
    [W, H] = s.ax === 'V' ? [w, l] : [l, w],
    at = s.ax === 'V' ? `translate(${colX(s.pos)} ${LID_MID})` : `translate(0 ${rowY(s.pos)})`;
  return `<g class="slot help1${hl === s.k ? ' hl' : ''}" transform="${at}"${tap ? ` data-act="slot" data-k="${s.k}" role="button" tabindex="0" aria-label="${esc(t('stick', { n: s.rod }))}"` : ''}><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="3"/><circle r="8.6" fill="${c}" stroke="#fff" stroke-width="1.4"/><text y="3.7" font-size="10.5" style="fill:${ink(c)}">${s.rod}</text></g>`;
}

const labels = half =>
  [0, 1, 2, 3, 4]
    .flatMap(i =>
      [
        inHalf(half, 'H') && `<g transform="translate(-75.6 ${rowY(i)})">`,
        inHalf(half, 'V') && `<g transform="translate(${colX(i)} -207.6)">`,
      ]
        .filter(Boolean)
        .map(g => `${g}<circle r="5.2"/><text y="2.7" font-size="7.4">${i + 1}</text></g>`),
    )
    .join('');

const spots = (half, list, cls, inner = '') =>
  (list || [])
    .flatMap(([r, c]) => ['box', 'lid'].filter(h => half === 'all' || half === h).map(h => spot(h, r, c)))
    .map(([x, y]) => `<g class="${cls}" transform="translate(${x} ${y})">${inner || '<circle r="10"/>'}</g>`)
    .join('');

/**
 * Zeichnet eine Hälfte ('box', 'lid') oder die ganze Truhe ('all').
 * bars: [{s, kind, cls, delay}], tap: leere Plätze und Felder antippbar, hl: hervorgehobener Platz,
 * plain: schlichte Zeichnung für den Druck, href: anderes Bild der offenen Truhe,
 * pair: [Reihe, Platz], die beim Zuklappen aufeinandertreffen, clash: Felder, an denen es klemmt.
 */
export function chestSVG(half, o = {}) {
  const { bars = [], tap, hl, pair, clash, ask = true, slots = true, href = INSIDE, plain, flat } = o,
    [x, y, w, h] = VIEW[half],
    keys = ['H', 'V'].flatMap(a => [0, 1, 2, 3, 4].map(i => a + i)),
    laid = new Set(bars.map(b => b.s.k));
  const empty = slots
    ? keys
        .filter(k => !laid.has(k) && inHalf(half, k[0]))
        .map(k => emptySlot(k, { tap, hl, ask }))
        .join('')
    : '';
  const drawn = bars
    .filter(b => inHalf(half, b.s.ax))
    .map(({ s, kind = 'given', cls = '', delay = 0 }) => {
      if (kind === 'help1') return knownRod(s, tap, hl);
      const act = tap
        ? ` data-act="${kind === 'mine' ? 'slot' : 'pair'}" data-k="${s.k}" role="button" tabindex="0" aria-label="${esc(t('stick', { n: s.rod }))}"`
        : '';
      return `<g class="laid ${kind} ${cls}${hl === s.k ? ' hl' : ''}" transform="${place(s)}"${act}><g class="drop" style="--d:${delay}ms">${bar(s.rod, s.side, '', flat)}<rect class="mk" x="-66" y="-10.7" width="132" height="21.4" rx="3.4"/></g></g>`;
    })
    .join('');
  return `<svg class="ch ch-${half}" viewBox="${x} ${y} ${w} ${h}">${plain ? PLAIN : `<image href="${href}" x="-82" y="-210" width="164" height="292"/>`}${labels(half) && `<g class="lbls">${labels(half)}</g>`}${empty}${drawn}${spots(half, pair ? [pair] : [], 'pair')}${spots(half, clash, 'clash', '<circle r="10.5"/><path d="M-4 -4L4 4M4 -4L-4 4"/>')}</svg>`;
}

/** Erhabene Knöpfe und Ringe für die schräge Ansicht: mehrere dünne Schichten übereinander. */
function relief(half, bars) {
  const [x, y, w, h] = VIEW[half],
    ax = half === 'box' ? 'H' : 'V';
  return [0, 1, 2, 3, 4, 5, 6]
    .map(
      i =>
        `<svg class="lay" style="--z:${((i + 1) * 0.68).toFixed(2)}" viewBox="${x} ${y} ${w} ${h}">${bars
          .filter(b => b.s.ax === ax && b.kind !== 'help1')
          .map(b => `<g transform="${place(b.s)}">${studs(b.s.rod, b.s.side, i / 6)}</g>`)
          .join('')}</svg>`,
    )
    .join('');
}

/** Die Truhe in der App: zwei Hälften, die sich wirklich zuklappen lassen (css/chest.css). */
export function chestHTML(o = {}) {
  const { bars = [], state = '', half } = o,
    tilt = state.includes('tilt');
  const part = (name, extra) =>
    `<div class="half ${name}${half && half !== name ? ' off' : ''}">${chestSVG(name, { ...o, flat: tilt })}${tilt ? relief(name, bars) : ''}${extra}</div>`;
  return `<div class="chest ${state}${half ? ` just-${half}` : ''}">${part('lid', '<i class="roof"></i><i class="wall top"></i><i class="wall left"></i><i class="wall right"></i>')}${part('box', '<i class="front"></i>')}</div>`;
}

/** An welchen Feldern treffen zwei Knöpfe oder zwei Ringe aufeinander? */
export function clashes(sticks) {
  const out = [];
  for (const h of sticks.filter(s => s.ax === 'H'))
    for (const v of sticks.filter(s => s.ax === 'V'))
      if (pat(h.rod, h.side, h.flip)[v.pos] === pat(v.rod, v.side, v.flip)[h.pos]) out.push([h.pos, v.pos]);
  return out;
}

/** Querschnitt durch ein Feld: Kasten unten, Deckel oben. ok, knobs (Knopf auf Knopf) oder rings. */
export function crossSection(kind) {
  const lo = kind === 'rings' ? 'R' : 'K',
    up = kind === 'knobs' ? 'K' : 'R',
    gap = kind === 'ok' ? 9 : 17,
    y0 = 62,
    A = '#f6c928',
    B = '#2f80ed',
    piece = (k, y, dir, c, e) =>
      k === 'K'
        ? `<rect x="51" y="${dir < 0 ? y - 8 : y}" width="18" height="8.5" rx="2" fill="${c}" stroke="${e}" stroke-width="1.4"/>`
        : [38, 71]
            .map(
              x =>
                `<rect x="${x}" y="${dir < 0 ? y - 8 : y}" width="11" height="8.5" rx="2" fill="${c}" stroke="${e}" stroke-width="1.4"/>`,
            )
            .join('');
  const top = y0 - gap;
  return `<svg class="cross" viewBox="0 0 120 84" aria-hidden="true">${piece(lo, y0, -1, A, '#a87d00')}${piece(up, top, 1, B, '#174f9c')}<rect x="14" y="${y0}" width="92" height="13" rx="3" fill="${A}" stroke="#a87d00" stroke-width="1.4"/><rect x="14" y="${top - 13}" width="92" height="13" rx="3" fill="${B}" stroke="#174f9c" stroke-width="1.4"/>${kind === 'ok' ? '' : `<path d="M8 ${y0 - gap / 2 - 3}l5 3-5 3M112 ${y0 - gap / 2 - 3}l-5 3 5 3" fill="none" stroke="#d6402a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
}
