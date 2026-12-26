import { CARD_PRINT, CARD_PRINT_MAX, DEF_COLORS, NAME } from '../config.js';
import { app, save } from '../core/state.js';
import { t } from '../i18n/index.js';
import { sfx } from '../lib/feedback.js';
import { esc } from '../lib/text.js';
import { ic } from '../ui/icons.js';
import { logo } from '../art/logo.js';
import { closeSheet, openSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { ACTIONS } from './registry.js';

const choice = (label, items) =>
  `<div class="pfmt" role="group" aria-label="${esc(label)}"><span class="seg">${items
    .map(
      ([on, act, v, text]) =>
        `<button class="${on ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${text}</button>`,
    )
    .join('')}</span></div>`;

/** Verschiebung in Worten, zum Beispiel "6 mm links". */
function fixText(key) {
  const mm = app.data.cardPrint[key],
    [left, right, up, down] = t('fixDir');
  if (!mm) return t('fixMid');
  const size = String(Math.abs(mm)).replace('.', app.data.lang === 'en' ? '.' : ',');
  return `${size} mm ${key.includes('_x_') ? (mm < 0 ? left : right) : mm < 0 ? up : down}`;
}

const fixRow = (side, key) => {
  const [left, right, up, down] = t('fixDir'),
    [less, more] = key.includes('_x_') ? [left, right] : [up, down],
    button = (d, dir) =>
      `<button class="ib a-${key.includes('_x_') ? 'x' : 'y'}${d < 0 ? 0 : 1}" data-act="fixMove" data-k="${key}" data-d="${d}" aria-label="${esc(`${side}, ${dir}`)}">${ic('back')}</button>`;
  return `<div class="fixrow">${button(-0.5, less)}<output aria-live="polite">${fixText(key)}</output>${button(0.5, more)}</div>`;
};

const fixBody = () =>
  `<p class="note">${t('fixP')}</p>${['front', 'back']
    .map(side => {
      const name = t(side === 'front' ? 'fixFront' : 'fixBack');
      return `<b>${name}</b>${fixRow(name, `${side}_x_mm`)}${fixRow(name, `${side}_y_mm`)}`;
    })
    .join('')}<b>${t('fixEdge')}</b>${choice(
    t('fixEdge'),
    ['long', 'short'].map(v => [
      app.data.cardPrint.flip_edge === v,
      'fixEdge',
      v,
      t(v === 'long' ? 'fixLong' : 'fixShort'),
    ]),
  )}<button class="btn txt wide" data-act="fixZero">${t('fixZero')}</button>`;

const fixPanel = open =>
  `<details class="adults fix"${open ? ' open' : ''}><summary><span>${t('fixH')}</span>${ic('back')}</summary><div class="fixb">${fixBody()}</div></details>`;

function fixSaved() {
  save();
  sfx.tap();
  const box = document.querySelector('#sheet .fixb');
  if (!box) return;
  const id = b => `${b.dataset.act}${b.dataset.k}${b.dataset.d}${b.dataset.v}`,
    last = box.contains(document.activeElement) && id(document.activeElement);
  box.innerHTML = fixBody();
  if (last) [...box.querySelectorAll('button')].find(b => id(b) === last)?.focus();
}

Object.assign(ACTIONS, {
  printSheet() {
    const f = app.ui.pfmt || 'c',
      one = !!app.ui.pone,
      same = app.data.colors.every((c, i) => String(c).toLowerCase() === DEF_COLORS[i]),
      btn = k =>
        same
          ? `<button class="btn pri wide" data-act="print" data-std="1" data-k="${k}">${ic('print')}${t(k === 'c' ? 'printCards' : 'printOne')}</button>`
          : `<button class="btn pri wide" data-act="print" data-std="0" data-k="${k}">${ic('print')}${t('printMine')}</button><button class="btn txt wide" data-act="print" data-std="1" data-k="${k}">${t('printStd')}</button>`,
      kinds = `${choice(t('cardsKind'), [
        [!one, 'pkind', '0', t('cardsTwo')],
        [one, 'pkind', '1', t('cardsOne')],
      ])}<p class="note">${t(one ? 'cardsOneP' : 'cardsTwoP')}</p>`,
      open = document.querySelector('#sheet .fix')?.open;
    openSheet(
      `<h2>${t('printG')}</h2><p>${t('printMineP')}</p>${choice(t('pfmtL'), [
        [f === 'c', 'pfmt', 'c', t('fmtCards')],
        [f === 'a5', 'pfmt', 'a5', t('fmtBook', { f: 'A5' })],
        [f === 'a4', 'pfmt', 'a4', t('fmtBook', { f: 'A4' })],
      ])}<h2 class="ph2">${t(f === 'c' ? 'cardsH' : 'bookH', { f: f.toUpperCase() })}</h2><p>${t(f === 'c' ? 'cardsP' : 'bookP', { f: f.toUpperCase() })}</p>${f === 'c' ? kinds : ''}<div class="stack">${btn(f)}</div>${f === 'c' ? fixPanel(open) : ''}`,
    );
  },

  pfmt(d) {
    app.ui.pfmt = d.v;
    sfx.tap();
    ACTIONS.printSheet();
  },

  pkind(d) {
    app.ui.pone = d.v === '1';
    sfx.tap();
    ACTIONS.printSheet();
  },

  /* Druckkorrektur: verschiebt nur die Zahlen im offenen Blatt, damit es nicht nach oben springt */
  fixMove(d) {
    const fix = app.data.cardPrint;
    fix[d.k] = Math.max(-CARD_PRINT_MAX, Math.min(CARD_PRINT_MAX, fix[d.k] + +d.d));
    fixSaved();
  },

  fixEdge(d) {
    app.data.cardPrint.flip_edge = d.v;
    fixSaved();
  },

  fixZero() {
    app.data.cardPrint = { ...CARD_PRINT };
    fixSaved();
  },

  async print(d) {
    const std = d.std === '1',
      cards = d.k === 'c',
      fmt = cards ? '' : d.k === 'a5' ? 'A5' : 'A4';
    closeSheet(true);
    try {
      const { preparePrint, printTitle } = await import('../print/output.js');
      const n = preparePrint(cards ? (app.ui.pone ? 'single' : 'cards') : fmt, std).querySelectorAll(
        '.page',
      ).length;
      app.ui.title = document.title;
      document.title = NAME[app.data.lang] + ' – ' + printTitle(cards);
      const ov = document.createElement('div');
      ov.id = 'pov';
      ov.innerHTML = `<div class="povc">${logo('povl')}<h1>${t(cards ? 'cardsReady' : 'printReady')}</h1><p>${t(
        cards ? 'cardsReadyP' : 'printReadyP',
        {
          n,
          s: n / 2,
          f: fmt,
          e: t(app.data.cardPrint.flip_edge === 'short' ? 'edgeShort' : 'edgeLong'),
        },
      )}</p><div class="stack"><button class="btn pri wide" data-act="printNow">${ic('print')}${t('printNow')}</button><button class="btn txt wide" data-act="printClose">${t('close')}</button></div></div>`;
      document.body.appendChild(ov);
    } catch (e) {
      toast('Error');
    }
  },

  printNow() {
    if (typeof window.print !== 'function') {
      toast(t('printNo'));
      return;
    }
    window.print();
  },

  printClose() {
    const a = document.getElementById('print'),
      b = document.getElementById('pov');
    if (a) a.remove();
    if (b) b.remove();
    document.body.classList.remove('printing');
    if (app.ui.title) document.title = app.ui.title;
  },
});
