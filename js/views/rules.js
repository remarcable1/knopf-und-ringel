import { boat, coin } from '../art/figures.js';
import { barPicture } from '../chest/bar.js';
import { chestHTML, crossSection } from '../chest/chest.js';
import { app, player } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { duoScene } from './duo.js';
import { navBar, sayButton, topBar } from '../ui/chrome.js';
import { ic } from '../ui/icons.js';

const rule = (n, title, text, art = '') =>
  `<article class="rule"><header><i>${n}</i><h2 data-say>${title}</h2>${sayButton()}</header><p data-say>${text}</p>${art}</article>`;

/** Die drei Fälle beim Zuklappen: passt, zwei Knöpfe, zwei Ringe. */
export const fits = () =>
  `<div class="fits">${[
    ['ok', 'fitOk'],
    ['knobs', 'fitKnobs'],
    ['rings', 'fitRings'],
  ]
    .map(
      ([k, text]) =>
        `<div class="fit ${k === 'ok' ? 'yes' : 'nope'}">${crossSection(k)}<b>${ic(k === 'ok' ? 'check' : 'close')}${t(text)}</b></div>`,
    )
    .join('')}</div>`;

/** Truhe zum Anfassen: Feld antippen zeigt den Partner, der Knopf klappt den Deckel zu. */
export function demoChest() {
  const { pair = [1, 3], shut } = app.ui.demo || {};
  return `<div class="fold demo" id="demo">${chestHTML({
    bars: TASKS[0].sol.map(s => ({ s })),
    pair: shut ? null : pair,
    tap: true,
    state: shut ? 'shut' : '',
  })}</div><button class="btn ton wide" data-act="demoShut">${ic('chest')}${t(shut ? 'demoOpen' : 'demoShut')}</button>`;
}

export function viewRules() {
  const secret = player().secret;
  const cards = [
    ['r1h', 'r1p', boat('', 'hello', 'hello')],
    ['r2h', 'r2p', fits()],
    ['r3h', 'r3p', demoChest()],
    ['r4h', 'r4p', `<div class="two">${barPicture(7, 0)}${barPicture(7, 1)}</div>`],
    ['r5h', 'r5p', ''],
    [
      'r6h',
      'r6p',
      `<ul class="key">${[3, 2, 1].map(v => `<li>${coin(v)}${t(['', 'keyBronze', 'keySilver', 'keyGold'][v])}</li>`).join('')}</ul>`,
    ],
    [
      'r7h',
      'r7p',
      `${duoScene(0)}<button class="btn ton wide" data-act="duoNext">${ic('duo')}${t('duoGo')}</button>`,
    ],
    secret
      ? [
          'r8h',
          'r8p',
          '<img class="pic" src="./assets/img/chest-drawer.webp" alt="" width="760" height="642">',
        ]
      : ['r8hNo', 'r8pNo', ''],
  ];
  return `<main class="view rulesv"><section class="phead sea">${topBar()}<h1>${t('rulesH')}</h1><p>${t('rulesP')}</p></section>
    <div class="body rules">${cards.map(([h, p, art], i) => rule(i + 1, t(h), t(p), art)).join('')}</div>${navBar()}</main>`;
}
