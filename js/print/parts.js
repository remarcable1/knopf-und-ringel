import { chestSVG } from '../chest/chest.js';
import { LEVEL_COLORS } from '../config.js';
import { app } from '../core/state.js';
import { t } from '../i18n/index.js';
import { ink } from '../lib/color.js';
import { gameName } from '../ui/chrome.js';
import { logo } from '../ui/icons.js';
import { colorOf } from '../ui/theme.js';
import { PRINT_TEXTS } from './texts.js';

/* Bausteine, die Heft und Karten gemeinsam benutzen. Aussehen: css/book.css */

export const text = () => PRINT_TEXTS[app.data.lang] || PRINT_TEXTS.en;

export const range = list =>
  list.length === 1
    ? t('task', { n: list[0].n })
    : text()
        .range.replace('{a}', list[0].n)
        .replace('{b}', list[list.length - 1].n);

export const levelStyle = i => {
  const l = LEVEL_COLORS[i];
  return `style="--lc:${l.c};--lci:${l.ci};--ls:${l.s};--lsi:${l.si}"`;
};

/** Der Aufbau eines Schatzes. Die freien Plätze sind gestrichelt. */
export const startChest = (x, extra = '') =>
  chestSVG('all', { plain: true, ask: false, bars: x.clues.map(s => ({ s })) }).replace(
    '</svg>',
    `${extra}</svg>`,
  );

/** Die Lösung: der Aufbau blass, die gesuchten Riegel kräftig. */
export const solvedChest = x =>
  `<div class="solved">${chestSVG('all', {
    plain: true,
    bars: x.sol.map((s, j) => ({ s, kind: (x.mask >> j) & 1 ? 'given' : 'sol' })),
  })}</div>`;

export const restChips = x =>
  `<div class="rest"><span>${text().rest}</span>${x.open
    .map(s => s.rod)
    .sort((a, b) => a - b)
    .map(n => `<b style="background:${colorOf(n)};color:${ink(colorOf(n))}">${n}</b>`)
    .join('')}</div>`;

export const brand = () => `<div class="brand">${logo()}<b>${gameName()}</b></div>`;

export const numbered = list =>
  `<ol>${list.map((s, i) => `<li><i>${i + 1}</i><span>${Array.isArray(s) ? `<b>${s[0]}</b>${s[1]}` : s}</span></li>`).join('')}</ol>`;
