import { captain, gull, island, octopus, waves } from '../art/figures.js';
import { barPicture } from '../chest/bar.js';
import { crossSection } from '../chest/chest.js';
import { chestPicture } from '../chest/pictures.js';
import { MW_URL } from '../config.js';
import { app } from '../core/state.js';
import { publicURL } from '../core/shared-link.js';
import { LEVEL_TASKS, TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { gameName } from '../ui/chrome.js';
import { brand, levelStyle, numbered, range, restChips, solvedChest, startChest, text } from './parts.js';
import { qrSVG } from './qr.js';

const PER_PAGE = 6,
  SOLUTIONS_PER_PAGE = 12;

const callout = (n, x, y) =>
  `<g class="call" transform="translate(${x} ${y})"><circle r="7.5"/><text y="3.7" font-size="10.5">${n}</text></g>`;

export const fitsRow = () =>
  `<div class="fits">${[
    ['ok', 'fitOk'],
    ['knobs', 'fitKnobs'],
    ['rings', 'fitRings'],
  ]
    .map(
      ([k, label]) =>
        `<div class="${k}">${crossSection(k)}<b>${k === 'ok' ? '✓' : '✗'} ${t(label)}</b></div>`,
    )
    .join('')}</div>`;

export const qrCodes = () => {
  const url = publicURL();
  return [
    [url, text().app],
    [MW_URL, text().files],
  ]
    .filter(([u]) => u)
    .map(([u, label]) => `<div class="qrc">${qrSVG(u)}<b>${label}</b></div>`)
    .join('');
};

/** Das Heft: 36 Seiten A4. Durch 4 teilbar, damit es sich auch als Broschüre drucken lässt. */
export function bookPages() {
  const T = text(),
    pages = [],
    add = (html, cls = '', foot = gameName()) =>
      pages.push(
        `<section class="page ${cls}">${html}${foot ? `<footer><span>${foot}</span><span>${pages.length + 1}</span></footer>` : ''}</section>`,
      );
  const taskPages = LEVEL_TASKS.reduce((n, l) => n + Math.ceil(l.length / (PER_PAGE - 1)), 0),
    firstSolution = 6 + taskPages;

  add(
    `${gull('g1')}${gull('g2')}<h1>${gameName()}</h1><h2>${T.book}</h2><p>${T.bookSub}</p>${chestPicture('open')}${captain('cap')}${octopus('oct')}${waves()}`,
    'cover',
    '',
  );

  add(
    `<h1>${t('w1H')}</h1><p class="lead">${t('w1P')}</p><div class="crewp">${captain('', 'worry')}${octopus('', 'worry')}${gull()}</div>
    <h2>${T.isles}</h2><div class="isles">${LEVEL_TASKS.map((l, i) => `<div ${levelStyle(i)}>${island(i)}<b>${t('lv')[i]}</b><span>${t('lvSub')[i]}</span><span>${range(l)}</span></div>`).join('')}</div>`,
    'story',
  );

  const rule = (n, art = '') => `<div class="rulep"><h2>${t(`r${n}h`)}</h2><p>${t(`r${n}p`)}</p>${art}</div>`;
  add(
    `<h1>${t('rulesH')}</h1><div class="two">${rule(1, chestPicture('closed'))}${rule(2, fitsRow())}${rule(4, `<div class="sides">${barPicture(7, 0)}${barPicture(7, 1)}</div>`)}${rule(5)}${rule(6)}${rule(7)}</div>
    <div class="safe"><b>${t('safeH')}</b><p>${t('safeP')}</p></div>`,
    'rulespage',
  );

  /* Beispielbild mit Zahlen: Deckel, Zahl und Zeichen, Knopf und Ring, freier Platz */
  const demo = TASKS[0],
    [lid, box] = ['V', 'H'].map(ax => demo.clues.find(s => s.ax === ax)),
    free = demo.open.find(s => s.ax === 'H') || demo.open[0];
  const marks = [
    [1, 0, -199],
    [2, (lid.pos - 2) * 22 - 13, lid.flip ? -84 : -190],
    [3, box.flip ? 72 : -60, (box.pos - 2) * 22 - 11],
    [4, 11, (box.pos - 2) * 22 + 10],
    [5, 30, (free.pos - 2) * 22],
  ];
  add(
    `<h1>${T.readH}</h1><div class="read"><div class="big">${startChest(demo, marks.map(m => callout(...m)).join(''))}</div>${numbered(T.read)}</div>
    <div class="band"><h2>${T.playH}</h2>${numbered(T.play)}<p>${T.one} ${T.solBook.replace('{p}', firstSolution)}</p></div>`,
    'readpage',
  );

  add(
    `<h1>${t('barsH')}</h1><p class="lead">${T.colors}</p><div class="allbars">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<div>${barPicture(n, 0)}${barPicture(n, 1)}</div>`).join('')}</div>`,
    'barspage',
  );

  LEVEL_TASKS.forEach((list, l) => {
    for (let i = 0; i < list.length; i += PER_PAGE - 1) {
      const part = list.slice(i, i + PER_PAGE - 1);
      add(
        `<div class="grid6"><div class="tile" ${levelStyle(l)}>${island(l)}<h2>${t('lv')[l]}</h2><p>${t('lvSub')[l]}</p><p>${range(part)}</p></div>${part
          .map(
            x =>
              `<div class="cell" ${levelStyle(l)}><header><b>${x.n}</b><i></i></header>${startChest(x)}${restChips(x)}</div>`,
          )
          .join('')}</div>`,
        '',
        `${t('lv')[l]}, ${t('lvSub')[l]}`,
      );
    }
  });

  for (let i = 0; i < TASKS.length; i += SOLUTIONS_PER_PAGE) {
    const part = TASKS.slice(i, i + SOLUTIONS_PER_PAGE),
      last = part.length < SOLUTIONS_PER_PAGE;
    add(
      `<div class="solhead"><h1>${T.solutions}</h1><p>${range(part)}<br>${T.solKey}</p></div><div class="grid12">${part
        .map(x => `<div ${levelStyle(x.lv)}><b>${x.n}</b>${solvedChest(x)}</div>`)
        .join(
          '',
        )}${last && app.data.drawer !== false ? `<div class="psst">${chestPicture('drawer')}<div><h2>${t('secretH')}</h2><p>${t('secretPrint')}</p></div></div>` : ''}</div>`,
      '',
      T.solutions,
    );
  }

  add(
    `${brand()}<h1>${T.backH}</h1><p>${T.backP}</p><div class="qrs">${qrCodes()}</div>${octopus('oct')}${waves()}`,
    'back',
    '',
  );
  return pages.join('');
}
