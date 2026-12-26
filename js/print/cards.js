import { boat, captain, compass, octopus, waves } from '../art/figures.js';
import { cardBack } from '../art/cardback.js';
import { cardScene } from '../art/scenes.js';
import { barPicture } from '../chest/bar.js';
import { chestPicture } from '../chest/pictures.js';
import { CARD_PRINT } from '../config.js';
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

/** Gemeinsame Rückseite der einseitigen Karten. */
const backCard = () => card(cardBack(gameName()), 'cback');

/**
 * Alle Karten, 67 x 95 mm. Auf ein A4-Blatt gehen acht, quer gelegt.
 * single = false: Schatz auf beiden Seiten, 72 Karten, so passen sie alle ins Geheimfach der Truhe.
 * single = true: vorne ein Schatz, hinten die gemeinsame Rückseite, 144 Karten.
 * fix: Druckkorrektur, siehe CARD_PRINT in js/config.js.
 */
export function cardPages({ single = false, fix = CARD_PRINT } = {}) {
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
    cards = single
      ? sides.map(side => [side, backCard()])
      : Array.from({ length: Math.ceil(sides.length / 2) }, (_, i) => [
          sides[2 * i],
          sides[2 * i + 1] || none,
        ]),
    page = (rear, x, y, turned, list) =>
      `<section class="page cards${rear ? ' rear' : ''}${turned ? ' turned' : ''}"><div class="sheet" style="--x:${x}mm;--y:${y}mm">${list.join('')}</div></section>`,
    empty = [none, none];
  let out = '';
  for (let i = 0; i < cards.length; i += PER_SHEET) {
    /* Auf dem Hochformat-Blatt liegen zwei Karten nebeneinander und vier untereinander.
       Vorne stehen die ersten vier links, von unten nach oben. Hinten sind links und rechts vertauscht,
       damit nach dem Wenden jede Rückseite hinter ihrer Vorderseite liegt. */
    const at = (row, column) => cards[i + column * 4 + 3 - row] || empty,
      rows = [0, 1, 2, 3];
    out +=
      page(
        false,
        fix.front_x_mm,
        fix.front_y_mm,
        false,
        rows.flatMap(r => [at(r, 0)[0], at(r, 1)[0]]),
      ) +
      page(
        true,
        fix.back_x_mm,
        fix.back_y_mm,
        fix.flip_edge === 'short',
        rows.flatMap(r => [at(r, 1)[1], at(r, 0)[1]]),
      );
  }
  return out;
}
