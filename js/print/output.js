import { DEF_COLORS } from '../config.js';
import { app } from '../core/state.js';
import { bookPages } from './book.js';
import { cardPages } from './cards.js';
import { text } from './parts.js';

export const printTitle = cards => text()[cards ? 'cards' : 'book'];

/**
 * Legt die Druckseiten unsichtbar in die Seite. Sichtbar werden sie nur im Druck (css/print.css).
 * what: 'cards' (Schatz auf beiden Seiten), 'single' (gemeinsame Rückseite), 'A4' oder 'A5'. std: Farben wie in den Druckdateien statt der eigenen.
 */
export function preparePrint(what, std) {
  document.getElementById('print')?.remove();
  document.getElementById('printpage')?.remove();
  const el = document.createElement('div'),
    { colors, lid, drawer } = app.data;
  el.id = 'print';
  if (std) Object.assign(app.data, { colors: DEF_COLORS.slice(), lid: 'arch', drawer: null });
  try {
    el.innerHTML = ['cards', 'single'].includes(what)
      ? cardPages({ single: what === 'single', fix: app.data.cardPrint })
      : bookPages();
  } finally {
    Object.assign(app.data, { colors, lid, drawer });
  }
  if (what === 'A5') {
    const size = document.createElement('style');
    size.id = 'printpage';
    size.textContent = '@page{size:A5;margin:0}';
    document.head.append(size);
    el.className = 'a5';
  }
  document.body.append(el);
  document.body.classList.add('printing');
  return el;
}
