import { app } from '../core/state.js';

import { de } from './de.js';
import { en } from './en.js';
import { fr } from './fr.js';
import { es } from './es.js';

export const I18N = { de, en, fr, es };

export function t(k, v) {
  let s = I18N[app.data.lang][k];
  if (s == null) s = I18N.en[k];
  if (typeof s === 'string' && v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  return s;
}

export const slotName = k => t(k[0] === 'H' ? 'row' : 'col', { n: +k[1] + 1 });

export const symChar = side => (side === 0 ? '●' : '▲');

export const symName = side => t(side === 0 ? 'circle' : 'triangle') + ' ' + symChar(side);
