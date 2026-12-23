import { coin, compass, island, miniChest, pet, serpent } from '../art/figures.js';
import { doneCoin, introDone, isOpen, levelSolved } from '../core/progress.js';
import { app, player } from '../core/state.js';
import { LEVEL_TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { esc } from '../lib/text.js';
import { ic } from '../ui/icons.js';
import { lvStyle } from '../ui/theme.js';

/* Die Schatzkarte. Beide Karten liegen auf demselben Pergament (.parch in css/map.css). */

/* ---------- Übersicht: fünf Inseln auf einer Route ---------- */

/** Für jeden Schatz ein Punkt: Münzfarbe = gesichert, heller Ring = wartet, blass = noch zu. */
const dots = tasks =>
  `<span class="dots" aria-hidden="true">${tasks
    .map(x => {
      const c = doneCoin(x);
      return `<i class="${c >= 0 ? `c${c}` : isOpen(x) ? 'open' : ''}"></i>`;
    })
    .join('')}</span>`;

function stop(level, here) {
  const tasks = LEVEL_TASKS[level],
    locked = level > 0 && !introDone(),
    a = levelSolved(level),
    b = tasks.length;
  return `<button class="stop s${level}${locked ? ' lock' : ''}" style="${lvStyle(level)}" data-act="island" data-l="${level}">
    ${level < 4 ? '<svg class="leg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M22 0C22 62 78 38 78 100"/></svg>' : ''}
    <span class="pic">${island(level)}${here ? `<i class="pin">${pet(player().av)}</i>` : ''}${locked ? `<i class="lk">${ic('lock')}</i>` : ''}</span>
    <span class="t"><b>${t('lv')[level]}</b><small>${t('lvSub')[level]}</small><small class="n">${locked ? t('lvLocked') : a === b ? `${ic('check')}${t('solvedOf', { a, b })}` : t('solvedOf', { a, b })}</small>${locked ? '' : dots(tasks)}</span></button>`;
}

/** next: der Schatz, der als Nächstes dran ist. Dort steht die Spielfigur. */
export const worldMap = next =>
  `<div class="parch world"><div class="route"><svg class="way" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M17 22C28 34 38 10 50 22S72 34 83 22C96 34 84 66 67 72S45 60 33 72"/></svg>${[
    0, 1, 2, 3, 4,
  ]
    .map(l => stop(l, next && next.lv === l))
    .join('')}${compass('rose')}${serpent('snake')}</div></div>`;

/* ---------- Eine Insel: ein Weg von Schatz zu Schatz ---------- */

const COLS = 5,
  STEP = 96,
  /* leichte Unruhe, damit der Weg wie von Hand gezeichnet aussieht */
  WOBBLE = [
    [0, -15, 5, 15, -3],
    [6, 14, -6, -14, 4],
  ];

function place(i, few) {
  const row = Math.floor(i / COLS),
    k = i % COLS,
    col = row % 2 ? COLS - 1 - k : k;
  return [58 + STEP * col, few ? 58 + (k % 2) * 46 : 62 + STEP * row + WOBBLE[row % 2][col]];
}

/** Weiche Linie durch alle Punkte (Catmull-Rom). */
function trail(points) {
  let d = `M${points[0]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]],
      c = (a, b, base, dir) => [0, 1].map(k => (base[k] + (dir * (b[k] - a[k])) / 5).toFixed(1));
    d += `C${c(p[0], p[2], p[1], 1)} ${c(p[1], p[3], p[2], -1)} ${p[2]}`;
  }
  return d;
}

/* Kleine Tintenzeichnungen zwischen den Schätzen, passend zur Insel */
const DOODLES = [
  '<path d="M0-9l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  '<path d="M-1 11C0 4 1-2 4-6M4-6c-5-5-10-4-12 0M4-6c-2-6-7-7-10-6M4-6c2-5 7-5 9-1M4-6c4-1 7 2 7 5"/>',
  '<path d="M-12-3h16a4 4 0 1 0-4-4M-9 3h20a4 4 0 1 1-4 4"/>',
  '<path d="M-12 9L-3-7h6l9 16zM-1-11c0-3 3-3 2-6"/>',
  '<path d="M-7 9V-2c0-10 14-10 14 0V9l-3.500-3L0 9l-3.500-3zM-2.500-2v1M2.500-2v1"/>',
];

function spot(x, at, here) {
  const c = doneCoin(x),
    open = isOpen(x),
    state = c >= 0 ? t('coinName')[c] : t(open ? 'stOpen' : 'stLocked');
  return `<button class="spot ${c >= 0 ? 'done' : open ? 'open' : 'lock'}${here ? ' here' : ''}${app.just === x.id ? ' just' : ''}" style="${at}" data-act="open" data-i="${x.n - 1}" aria-label="${esc(`${t('task', { n: x.n })}, ${state}`)}">${
    c >= 0 ? coin(c, x.n) : `${open ? miniChest() : ''}<b>${x.n}</b>`
  }${here ? `<i class="pin">${pet(player().av)}</i>` : ''}</button>`;
}

export function islandMap(level) {
  const tasks = LEVEL_TASKS[level],
    few = tasks.length <= COLS,
    height = few ? 166 : STEP * Math.ceil(tasks.length / COLS) + 26,
    points = tasks.map((_, i) => place(i, few)),
    here = tasks.find(x => doneCoin(x) < 0 && isOpen(x)),
    marks = [];
  if (!few)
    for (let r = 0; r < tasks.length / COLS - 1; r++)
      for (let c = r % 2; c < COLS - 1; c += 2) marks.push([106 + STEP * c, 110 + STEP * r]);
  return `<div class="parch"><div class="spots" style="aspect-ratio:500/${height}"><svg class="trail" viewBox="0 0 500 ${height}" aria-hidden="true">${marks
    .map(p => `<g class="ink" transform="translate(${p})">${DOODLES[level]}</g>`)
    .join('')}<path d="${trail(points)}"/></svg>${tasks
    .map((x, i) =>
      spot(x, `left:${points[i][0] / 5}%;top:${((points[i][1] / height) * 100).toFixed(2)}%`, x === here),
    )
    .join('')}</div></div>`;
}
