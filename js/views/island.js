import { coin, gull, miniChest, waves } from '../art/figures.js';
import { landscape } from '../art/scenes.js';
import { coinsOf, introDone, levelSolved } from '../core/progress.js';
import { app, player } from '../core/state.js';
import { LEVEL_TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { esc } from '../lib/text.js';
import { navBar, purse, sayButton } from '../ui/chrome.js';
import { speech } from '../ui/crew.js';
import { ic } from '../ui/icons.js';
import { lvStyle } from '../ui/theme.js';
import { islandMap } from './map.js';

export function viewIsland() {
  const l = app.route.lv | 0,
    tasks = LEVEL_TASKS[l],
    a = levelSolved(l),
    b = tasks.length,
    locked = l > 0 && !introDone(),
    full = a === b,
    /* Auf jeder zweiten Insel erzählt die Krake */
    story = speech(l % 2, full ? t('isleFull') : t('tale')[l], full ? 'happy' : l === 4 ? 'worry' : 'hello');
  return `<main class="view isl at${l}" style="${lvStyle(l)}"><section class="ihead sea">${landscape(l)}<header class="tbar"><button class="ib" data-act="up" aria-label="${esc(t('back'))}">${ic('back')}</button><h1>${t('lv')[l]}<small>${t('lvSub')[l]}</small></h1>${sayButton()}</header><div class="iscene">${full ? '' : gull('g1')}${story}</div>${waves()}</section>
    <div class="body"><div class="secth"><h2>${t('solvedOf', { a, b })}</h2>${purse(coinsOf(player(), tasks))}</div>
      ${full ? '' : `<p class="mid">${t(locked ? 'lvLocked' : 'isleHint')}</p>`}
      ${islandMap(l)}
      <ul class="key"><li>${miniChest()}${t('keyOpen')}</li><li>${coin(3)}${t('keyGold')}</li><li>${coin(2)}${t('keySilver')}</li><li>${coin(1)}${t('keyBronze')}</li><li>${coin(0)}${t('keyShell')}</li></ul>
      ${full ? `<button class="btn ton wide" data-act="askReplay" data-l="${l}">${ic('redo')}${t('lvReplay')}</button>` : ''}</div>${navBar()}</main>`;
}
