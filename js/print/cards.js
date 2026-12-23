import { boat, captain, compass, octopus, waves } from '../art/figures.js';
import { cardScene } from '../art/scenes.js';
import { barPicture } from '../chest/bar.js';
import { chestPicture } from '../chest/pictures.js';
import { app } from '../core/state.js';
import { LEVEL_TASKS, TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { gameName } from '../ui/chrome.js';
import { fitsRow, qrCodes } from './book.js';
import { duoScene } from '../views/duo.js';
import { levelStyle, numbered, range, restChips, solvedChest, startChest, text } from './parts.js';

const card = (html, cls = '', attrs = '') =>
  `<div class="card ${cls}" ${attrs}><div class="in">${html}</div></div>`;

const taskCard = x =>
  card(
    `${cardScene(x.lv)}<header><b>${t('task', { n: x.n })}</b><span>${t('lv')[x.lv]}</span></header><div class="row">${startChest(x)}${restChips(x)}</div>`,
    `ctask scene${x.lv} ${x.open.length > 4 ? 'many' : ''}`,
    levelStyle(x.lv),
  );

const solutionCard = list =>
  card(
    `${compass('rose')}<header><b>${text().solutions}</b><span>${range(list)}</span></header><div class="four">${list
      .map(x => `<div ${levelStyle(x.lv)}><b>${x.n}</b>${solvedChest(x)}</div>`)
      .join('')}</div>`,
    'csol',
  );

const textCard = (title, html, cls = '') => card(`<h2>${title}</h2>${html}`, `ctext ${cls}`);

/** Titelbild einer Insel. Damit hat jede Insel ihren eigenen Stapel, denn auf keiner Karte mischen sich zwei Inseln. */
const isleCard = (lv, html) =>
  card(
    `${cardScene(lv)}<h2>${t('lv')[lv]}</h2><span class="rg">${range(LEVEL_TASKS[lv])}</span><p class="sub">${t('lvSub')[lv]}</p>${html}`,
    `cisle scene${lv}`,
    levelStyle(lv),
  );

const box = (title, html) => `<div class="tip"><b>${title}</b>${html}</div>`;

const PER_SHEET = 8;

/** Alle Karten, 67 x 95 mm. So passen sie ins Geheimfach der Truhe. Auf ein A4-Blatt gehen acht, quer gelegt. */
export function cardPages() {
  const T = text(),
    solutions = [];
  for (let i = 0; i < TASKS.length; i += 4) solutions.push(solutionCard(TASKS.slice(i, i + 4)));

  const titles = [
    `${captain('host', 'point')}${box(t('r5h'), `<p>${t('r5p')}</p>`)}`,
    octopus('host', 'happy'),
    boat('host', 'worry', 'worry'),
    octopus('host', 'worry'),
    app.data.drawer === false
      ? chestPicture('closed', 'host')
      : box(t('secretH'), `<p>${t('secretPrint')}</p>`) + chestPicture('drawer', 'host'),
  ];

  const sides = [
    card(`<h1>${gameName()}</h1><h2>${T.cards}</h2><p>${t('w1P')}</p>${boat()}${waves()}`, 'ccover'),
    textCard(T.playH, `${numbered(T.play)}<p>${T.one} ${T.solCards}</p>`, 'dense'),
    textCard(t('r2h'), `<p>${t('r2p')}</p>${fitsRow()}`),
    textCard(T.readH, numbered(T.read), 'dense'),
    textCard(
      t('r4h'),
      `<p>${t('r4p')}</p><div class="sides">${barPicture(7, 0)}${barPicture(7, 1)}</div><p>${T.colors}</p>`,
    ),
    textCard(t('r7h'), `<p>${t('r7p')}</p>${duoScene(0)}`),
    ...LEVEL_TASKS.flatMap((l, lv) => [isleCard(lv, titles[lv]), ...l.map(taskCard)]),
    ...solutions,
    textCard(T.backH, `<p>${T.backP}</p><div class="qrs">${qrCodes()}</div>${captain('low', 'hello')}`),
  ];

  const none = '<div class="card"></div>',
    cards = [];
  for (let i = 0; i < sides.length; i += 2) cards.push([sides[i], sides[i + 1] || none]);
  let out = '';
  for (let i = 0; i < cards.length; i += PER_SHEET) {
    const sheet = Array.from({ length: PER_SHEET }, (_, k) => cards[i + k] || [none, none]),
      /* Rückseiten sind in jeder Reihe gespiegelt, damit sie beim Wenden zusammenpassen */
      backs = sheet.map((_, k) => sheet[k < 4 ? 3 - k : 11 - k]);
    out +=
      `<section class="page cards"><div class="sheet">${sheet.map(c => c[0]).join('')}</div></section>` +
      `<section class="page cards rear"><div class="sheet">${backs.map(c => c[1]).join('')}</div></section>`;
  }
  return out;
}
