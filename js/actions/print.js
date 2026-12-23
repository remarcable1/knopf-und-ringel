import { DEF_COLORS, NAME } from '../config.js';
import { app } from '../core/state.js';
import { t } from '../i18n/index.js';
import { sfx } from '../lib/feedback.js';
import { esc } from '../lib/text.js';
import { ic } from '../ui/icons.js';
import { logo } from '../art/logo.js';
import { closeSheet, openSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { ACTIONS } from './registry.js';

Object.assign(ACTIONS, {
  printSheet() {
    const f = app.ui.pfmt || 'c',
      same = app.data.colors.every((c, i) => String(c).toLowerCase() === DEF_COLORS[i]),
      btn = k =>
        same
          ? `<button class="btn pri wide" data-act="print" data-std="1" data-k="${k}">${ic('print')}${t(k === 'c' ? 'printCards' : 'printOne')}</button>`
          : `<button class="btn pri wide" data-act="print" data-std="0" data-k="${k}">${ic('print')}${t('printMine')}</button><button class="btn txt wide" data-act="print" data-std="1" data-k="${k}">${t('printStd')}</button>`;
    openSheet(
      `<h2>${t('printG')}</h2><p>${t('printMineP')}</p><div class="pfmt" role="group" aria-label="${esc(t('pfmtL'))}"><span class="seg">${[
        ['c', t('fmtCards')],
        ['a5', t('fmtBook', { f: 'A5' })],
        ['a4', t('fmtBook', { f: 'A4' })],
      ]
        .map(
          ([k, l]) =>
            `<button class="${f === k ? 'on' : ''}" data-act="pfmt" data-f="${k}" aria-pressed="${f === k}">${l}</button>`,
        )
        .join(
          '',
        )}</span></div><h2 style="margin-top:18px;font-size:19px">${t(f === 'c' ? 'cardsH' : 'bookH', { f: f.toUpperCase() })}</h2><p>${t(f === 'c' ? 'cardsP' : 'bookP', { f: f.toUpperCase() })}</p><div class="stack">${btn(f)}</div>`,
    );
  },

  pfmt(d) {
    app.ui.pfmt = d.f;
    sfx.tap();
    ACTIONS.printSheet();
  },

  async print(d) {
    const std = d.std === '1',
      cards = d.k === 'c',
      fmt = cards ? '' : d.k === 'a5' ? 'A5' : 'A4';
    closeSheet(true);
    try {
      const { preparePrint, printTitle } = await import('../print/output.js');
      const n = preparePrint(cards ? 'cards' : fmt, std).querySelectorAll('.page').length;
      app.ui.title = document.title;
      document.title = NAME[app.data.lang] + ' – ' + printTitle(cards);
      const ov = document.createElement('div');
      ov.id = 'pov';
      ov.innerHTML = `<div class="povc">${logo('povl')}<h1>${t(cards ? 'cardsReady' : 'printReady')}</h1><p>${t(cards ? 'cardsReadyP' : 'printReadyP', { n, s: n / 2, f: fmt })}</p><div class="stack"><button class="btn pri wide" data-act="printNow">${ic('print')}${t('printNow')}</button><button class="btn txt wide" data-act="printClose">${t('close')}</button></div></div>`;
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
