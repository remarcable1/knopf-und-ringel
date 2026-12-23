import { coin } from '../art/figures.js';
import { barPicture } from '../chest/bar.js';
import { turnOf } from '../chest/chest.js';
import { coinFor, helpCount, taskPhase } from '../core/progress.js';
import { app, player, taskState } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { slotName, symChar, t } from '../i18n/index.js';
import { cap, esc } from '../lib/text.js';
import { sayButton } from '../ui/chrome.js';
import { crewName, figure } from '../ui/crew.js';
import { ic } from '../ui/icons.js';
import { openSheet } from '../ui/sheet.js';
import { turnBar } from './bars.js';
import { barChip, restRods } from './task.js';
import { fits } from './rules.js';

/** Überschrift. Mit who spricht eine der Figuren. */
const title = (text, who, mood) =>
  `<div class="shead${who == null ? '' : ' crewed'}">${who == null ? '' : figure(who, mood)}<div>${who == null ? '' : crewName(who)}<h2 data-say>${text}</h2></div>${sayButton()}</div>`;

const task = () => TASKS[app.route.i];

const costLine = costs =>
  `<p class="costn">${coin(costs ? Math.max(1, coinFor(task()) - 1) : coinFor(task()))}${t(costs ? 'cost' : 'costNone', { c: t('coinName')[Math.max(1, coinFor(task()) - 1)] })}</p>`;

/** Tipp zu einem Platz. hint steht nur da, wenn der Tipp-Knopf gedrückt wurde. */
export function slotSheet(k, hint) {
  const x = task(),
    level = (taskState(x).help || {})[k] || 0,
    s = x.sol.find(q => q.k === k);
  openSheet(`${title(hint ? t('tipH') : esc(cap(slotName(k))), 1, 'look')}<p data-say>${hint ? esc(hint) : t('onChest')}</p>
    <p class="ask" data-say>${t(level === 1 ? 'askFull' : 'askRod', { n: s.rod })}</p>
    ${costLine(!level && helpCount(x) < 2)}
    <div class="cta"><button class="btn ton" data-act="slotNo">${t('noSelf')}</button><button class="btn pri" data-act="reveal" data-k="${k}">${t('yesShow')}</button></div>
    ${hint ? `<div class="giveup"><button class="lnk" data-act="solution">${t('showSolution')}</button><span class="note">${t('showSolutionP')}</span></div>` : ''}`);
}

export function rodSheet(n) {
  app.sides.s = 0;
  openSheet(
    `<h2>${t('stick', { n })} <span id="sds">${t('side', { sym: symChar(0) })}</span></h2>${turnBar(n, 's')}<p class="note">${t('tapTurn')}</p>`,
  );
}

const choice = (act, icon, head, text) =>
  `<button class="choice" data-act="${act}">${ic(icon)}<span><b>${head}</b><small>${text}</small></span></button>`;

/** Alles, was man nur selten braucht, an einem Ort. */
export function moreSheet() {
  const x = task(),
    phase = taskPhase(x),
    running = !['win', 'done'].includes(phase);
  openSheet(`<h2>${t('task', { n: x.n })}</h2><div class="choices">
    ${running ? choice('rebuild', 'bars', t('rebuildH'), t('rebuildP')) + choice('duoStart', 'duo', t('duoGo'), t('duoMoreP')) + choice('taskReset', 'redo', t('freshH'), t('freshP')) : ''}
    ${choice('share', 'share', t('share'), t('shareP'))}</div>`);
}

/** Die eine Regel des Spiels, in drei Bildern. */
export function fitsSheet() {
  openSheet(
    `${title(t('r2h'), 1, 'hello')}<p data-say>${t('r2p')}</p>${fits()}<div class="cta"><button class="btn pri" data-act="closeSheet">${t('gotIt')}</button></div>`,
  );
}

/** Geprüft wird mit der echten Truhe: Geht der Deckel zu, stimmt alles. */
export function shutSheet() {
  openSheet(`${title(t('shutH'), 0, 'point')}<img class="pic" src="./assets/img/chest-closed.webp" alt="" width="760" height="593"><p data-say>${t(player().secret ? 'shutP2' : 'shutP')}</p>
    <div class="cta"><button class="btn ton" data-act="jam">${ic('close')}${t('shutNo')}</button><button class="btn pri" data-act="shutYes">${ic('check')}${t('shutYes')}</button></div>`);
}

export function jamSheet() {
  openSheet(`${title(t('jamH'), 0, 'worry')}<img class="pic" src="./assets/img/chest-jam.webp" alt="" width="760" height="580"><p data-say>${t('jamP')}</p><div class="choices">
    ${choice('entry', 'eye', t('jamWhere'), t('jamWhereP'))}${choice('tip', 'bulb', t('jamTip'), t('jamTipP'))}${choice('closeSheet', 'bars', t('jamSelf'), t('jamSelfP'))}</div>`);
}

/** Welcher Riegel liegt hier? Erst die Nummer, dann das Bild, das genauso aussieht. */
export function layRodSheet(k) {
  const x = task(),
    mine = (taskState(x).lay || {})[k];
  openSheet(
    `${title(esc(t('layQ', { slot: slotName(k) })))}<div class="qchips">${restRods(x)
      .map(n => barChip(n, 'layPick'))
      .join(
        '',
      )}</div>${mine ? `<button class="lnk" data-act="layOff" data-k="${k}">${t('layOff', { n: mine.rod })}</button>` : ''}`,
  );
}

export function layTurnSheet(k, rod) {
  const s = task().sol.find(q => q.k === k),
    pics = [0, 1].flatMap(side => [0, 1].map(flip => ({ side, flip })));
  openSheet(
    `${title(t('laySame'))}<p data-say>${t('laySameP')}</p><div class="pics ${s.ax}">${pics
      .map(
        (p, i) =>
          `<button data-act="layPut" data-side="${p.side}" data-flip="${p.flip}" aria-label="${esc(t('laySame'))} ${i + 1}">${barPicture(rod, p.side, turnOf({ ax: s.ax, flip: p.flip }))}</button>`,
      )
      .join('')}</div><button class="lnk" data-act="layAgain">${t('layOther')}</button>`,
  );
}
