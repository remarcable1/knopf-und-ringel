import { boat, coin, gull, waves } from '../art/figures.js';
import { coinsOf, nextTask } from '../core/progress.js';
import { app, player, taskState } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { esc } from '../lib/text.js';
import { myPurse, navBar, purse, sayButton, topBar } from '../ui/chrome.js';
import { avatar, ic } from '../ui/icons.js';
import { worldMap } from './map.js';

function ranking() {
  if (app.data.players.length < 2) return '';
  const rows = app.data.players
    .map(p => ({ p, c: coinsOf(p) }))
    .sort((x, y) => y.c[3] - x.c[3] || y.c[2] - x.c[2] || y.c[1] - x.c[1]);
  return `<h2 class="sect">${t('rank')}</h2><div class="rank">${rows
    .map(
      ({ p, c }) =>
        `<div class="rk${p.id === player().id ? ' me' : ''}">${avatar(p)}<b>${esc(p.name)}</b>${purse(c)}</div>`,
    )
    .join('')}</div>`;
}

export function viewHome() {
  const x = nextTask(),
    started = x && (taskState(x).setup | 0) > 0,
    all = TASKS.every(y => player().done[y.id]),
    line = !x || all ? t('homeAll') : t(x.n === 1 ? 'homeFirst' : 'homeNext', { n: x.n });
  return `<main class="view home"><section class="hero sea">${topBar()}
    <div class="shore"><div class="scene">${gull('g1')}<div class="say2"><div class="bubble"><b data-say>${esc(t('hello', { name: player().name }))}</b><p data-say>${line}</p>${sayButton()}</div></div>
      ${boat('', 'hello', x ? 'hello' : 'happy')}</div>${waves()}</div>
    <div class="deep">${x ? `<div class="herob"><button class="btn pri big1" data-act="open" data-i="${x.n - 1}">${coin(3, x.n)}<span>${t(started ? 'goOnTask' : 'goTask', { n: x.n })}</span></button><button class="btn sea2" data-act="duoNext">${ic('duo')}<span>${t('duoGo')}</span></button></div>` : ''}</div></section>
    <div class="body"><div class="secth"><h2>${t('mapH')}</h2>${myPurse()}</div>
    ${worldMap(x)}${ranking()}</div>${navBar()}</main>`;
}
