import { boat, waves } from '../art/figures.js';
import { landscape } from '../art/scenes.js';
import { coinsOf, levelSolved } from '../core/progress.js';
import { app, player } from '../core/state.js';
import { LEVEL_TASKS, TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { sfx } from '../lib/feedback.js';
import { purse, sayButton } from '../ui/chrome.js';
import { confetti } from '../ui/toast.js';

/** Eine ganze Insel ist leergeräumt. */
export function viewIslandDone() {
  const l = app.route.lv | 0,
    all = [0, 1, 2, 3, 4].every(i => levelSolved(i) === LEVEL_TASKS[i].length),
    c = coinsOf(player(), LEVEL_TASKS[l]),
    next = l < 4 && levelSolved(l + 1) < LEVEL_TASKS[l + 1].length ? l + 1 : -1,
    text = all
      ? t('allDoneP')
      : t(l === 0 ? 'isle0P' : c[3] === LEVEL_TASKS[l].length ? 'islePerfect' : 'isleDoneP', {
          n: LEVEL_TASKS[l].length,
        });
  return `<main class="full sea idone at${l}"><div class="scenec">${landscape(l)}${boat('', 'happy', 'happy')}${waves()}</div>
    <div class="wcard"><div class="shead"><h1 data-say>${all ? t('allDoneH', { n: TASKS.length }) : t('isleDoneH', { lv: t('lv')[l] })}</h1>${sayButton()}</div><p data-say>${text}</p>${purse(c)}
    ${next > 0 && !all ? `<button class="btn pri wide" data-act="toIsland" data-l="${next}">${t('isleNext', { lv: t('lv')[next] })}</button>` : ''}
    <button class="btn ton wide" data-act="toMap">${t('toMap')}</button></div></main>`;
}

export function islandDoneEffects() {
  sfx.fanfare(0.2);
  setTimeout(confetti, 250);
}
