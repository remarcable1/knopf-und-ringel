import { clashes } from '../chest/chest.js';
import { bestSlot, coinFor, fitsLike, introDone, nextTask, taskPhase } from '../core/progress.js';
import { go, render } from '../core/router.js';
import { app, freshUi, player, save, taskState } from '../core/state.js';
import { LEVEL_TASKS, TASKS } from '../core/tasks.js';
import { win } from '../core/win.js';
import { slotName, symChar, t } from '../i18n/index.js';
import { buzz, sfx } from '../lib/feedback.js';
import { patch } from '../lib/dom.js';
import { cap, esc } from '../lib/text.js';
import { closeSheet, openSheet, sheetOpen } from '../ui/sheet.js';
import { confetti, toast } from '../ui/toast.js';
import { demoChest } from '../views/rules.js';
import {
  fitsSheet,
  jamSheet,
  layRodSheet,
  layTurnSheet,
  moreSheet,
  rodSheet,
  shutSheet,
  slotSheet,
} from '../views/task-sheets.js';
import { layList, openSlots, redrawTask, sureList } from '../views/task.js';
import { ACTIONS } from './registry.js';

const task = () => TASKS[app.route.i];

/** Zustand der Anzeige ändern und neu zeichnen. */
function show(change = {}) {
  Object.assign(app.ui, { hl: null, pair: null }, change);
  redrawTask();
}

/** Beim allerersten Schatz zeigt die App von selbst, was zusammenpasst. */
function firstFits() {
  if (taskPhase(task()) === 'solve' && !Object.keys(player().done).length && !player().fits) {
    player().fits = 1;
    save();
    fitsSheet();
  }
}

function setDuo(step) {
  const st = taskState(task());
  if (step) st.duo = step;
  else delete st.duo;
  save();
}

Object.assign(ACTIONS, {
  /* ---------- Aufbauen ---------- */

  cleared() {
    taskState(task()).clear = 1;
    save();
    sfx.tap();
    show();
  },

  placed() {
    const x = task(),
      st = taskState(x);
    st.setup = (st.setup | 0) + 1;
    save();
    if (st.setup >= x.clues.length) {
      sfx.step();
      buzz(12);
    } else sfx.place();
    show();
    firstFits();
  },

  /* einen Schritt zurück, falls zu schnell getippt wurde */
  stepBack() {
    const st = taskState(task());
    if (st.setup | 0) st.setup--;
    else delete st.clear;
    save();
    sfx.tap();
    show();
  },

  showAll() {
    const x = task(),
      { route } = app,
      from = (taskState(x).setup | 0) + 1;
    taskState(x).setup = x.clues.length;
    save();
    sfx.step();
    show({ anim: { from } });
    setTimeout(
      () => app.route === route && !sheetOpen() && firstFits(),
      (x.clues.length - from) * 170 + 1300,
    );
  },

  /* die eine Regel, jederzeit zum Nachschauen */
  fits() {
    sfx.tap();
    fitsSheet();
  },

  /* ---------- Funkspiel zu zweit ---------- */

  duoNext() {
    const x = nextTask() || TASKS[0];
    if (player().done[x.id]) app.route.replay = true;
    go('task', { i: x.n - 1, replay: !!player().done[x.id] });
    ACTIONS.duoStart();
  },

  duoStart() {
    const st = taskState(task());
    st.setup = 0;
    st.clear = 1;
    setDuo(1);
    closeSheet();
    sfx.tap();
    show({ entry: false, clash: null });
  },

  duoNextStep() {
    setDuo(taskState(task()).duo + 1);
    sfx.tap();
    show();
  },

  /* Beide haben verglichen. Danach geht es gemeinsam weiter, egal ob etwas umgelegt werden musste. */
  duoEnd(d) {
    const x = task();
    taskState(x).setup = x.clues.length;
    setDuo(0);
    if (d.ok) {
      sfx.ok();
      confetti();
    } else sfx.step();
    toast(t(d.ok ? 'duoOkT' : 'duoFixT'));
    show();
    firstFits();
  },

  duoBack() {
    const st = taskState(task());
    if (st.duo > 1) setDuo(st.duo - 1);
    else {
      setDuo(0);
      delete st.clear;
      save();
    }
    sfx.tap();
    show();
  },

  /* ---------- Die Truhe ansehen ---------- */

  /* Riegel angetippt: Welches Feld im Deckel gehört zu welchem in der Truhe? */
  pair(d, el, e) {
    const demo = el.closest('#demo'),
      field = fieldAt(el, e);
    sfx.tap();
    if (demo) {
      app.ui.demo = { pair: field, shut: false };
      redrawDemo();
    } else show({ pair: field });
  },

  pairOff() {
    show();
  },

  /* Einlegen noch einmal zeigen */
  replayBar() {
    sfx.tap();
    show();
  },

  peek() {
    sfx.turn();
    show({ opened: !app.ui.opened });
  },

  demoShut() {
    const d = app.ui.demo || {};
    app.ui.demo = { ...d, shut: !d.shut };
    const chest = document.querySelector('#demo .chest');
    chest.classList.toggle('shut', app.ui.demo.shut);
    if (app.ui.demo.shut) sfx.close();
    else sfx.turn();
    setTimeout(redrawDemo, 850);
  },

  /* ---------- Knobeln und Tipps ---------- */

  slot(d) {
    sfx.tap();
    show({ hl: d.k });
    if (app.ui.entry) layRodSheet(d.k);
    else slotSheet(d.k);
  },

  tip() {
    const b = bestSlot(task());
    if (!b) {
      ACTIONS.check();
      return;
    }
    show({ hl: b.s.k, entry: false });
    slotSheet(b.s.k, cap(t(b.k >= 2 ? 'tipBest' : 'tipAny', { slot: slotName(b.s.k), k: b.k })));
  },

  reveal(d) {
    const x = task(),
      st = taskState(x),
      s = x.sol.find(q => q.k === d.k);
    st.help = st.help || {};
    const level = Math.min(2, (st.help[d.k] || 0) + 1);
    st.help[d.k] = level;
    if (level === 2 && st.lay)
      for (const k in st.lay) if (k === d.k || st.lay[k].rod === s.rod) delete st.lay[k];
    save();
    sfx.place();
    buzz(15);
    show({ hl: d.k, anim: d.k });
    if (level === 2) {
      closeSheet();
      toast(t('rodHereFull', { n: s.rod }));
    } else slotSheet(d.k);
  },

  slotNo() {
    closeSheet();
    show();
  },

  solution() {
    closeSheet();
    win(0);
  },

  rod(d) {
    sfx.tap();
    rodSheet(+d.n);
  },

  turnBar(d, el) {
    const side = (app.sides[d.id] = app.sides[d.id] ? 0 : 1);
    el.firstElementChild.classList.toggle('back', !!side);
    sfx.tap();
    buzz(8);
    const label = document.getElementById(`sd${d.id}`);
    if (label) label.textContent = t('side', { sym: symChar(side) });
  },

  /* ---------- Zuklappen ---------- */

  check() {
    sfx.tap();
    show();
    shutSheet();
  },

  shutYes() {
    win(coinFor(task()));
  },

  jam() {
    sfx.no();
    jamSheet();
  },

  /* Das Kind zeigt, wie es gelegt hat. Die App sagt, wo es klemmt. Das kostet nichts. */
  entry() {
    const x = task();
    closeSheet();
    if (!openSlots(x).length) {
      toast(t('entrySure'));
      return;
    }
    show({ entry: true, clash: null, bad: null });
  },

  entryOff() {
    sfx.tap();
    show({ entry: false });
  },

  layPick(d) {
    app.ui.layRod = +d.n;
    sfx.tap();
    layTurnSheet(app.ui.hl, app.ui.layRod);
  },

  layAgain() {
    sfx.tap();
    layRodSheet(app.ui.hl);
  },

  layPut(d) {
    const st = taskState(task()),
      k = app.ui.hl;
    st.lay = st.lay || {};
    st.lay[k] = { rod: app.ui.layRod, side: +d.side, flip: +d.flip };
    save();
    sfx.place();
    closeSheet();
    show({ anim: k });
  },

  layOff(d) {
    delete taskState(task()).lay[d.k];
    save();
    sfx.tap();
    closeSheet();
    show();
  },

  entryCheck() {
    const x = task(),
      found = clashes(sureList(x).concat(layList(x)));
    if (!found.length) {
      sfx.ok();
      show();
      openSheet(
        `<h2>${t('entryOkH')}</h2><p>${t('entryOkP')}</p><ul class="hints">${t('entryOkL')
          .map(s => `<li>${s}</li>`)
          .join(
            '',
          )}</ul><div class="cta"><button class="btn pri" data-act="entryOkGo">${t('entryOkGo')}</button></div>`,
      );
      return;
    }
    sfx.no();
    show({ clash: found, bad: null, entry: false });
  },

  entryOkGo() {
    closeSheet();
    show({ entry: false });
  },

  showBad() {
    const x = task(),
      st = taskState(x),
      bad = layList(x)
        .filter(
          s =>
            !fitsLike(
              x.sol.find(q => q.k === s.k),
              s,
            ),
        )
        .map(s => s.k);
    st.wrong = (st.wrong | 0) + 1;
    save();
    sfx.place();
    show({ bad });
  },

  /* Zurück zum Knobeln. Falsch gezeigte Riegel werden vergessen, die richtigen bleiben gemerkt. */
  entryDone() {
    const st = taskState(task());
    (app.ui.bad || []).forEach(k => delete st.lay[k]);
    save();
    sfx.tap();
    show({ clash: null, bad: null, entry: false });
  },

  /* ---------- Danach ---------- */

  secret() {
    const { levelUp } = app.route.win;
    sfx.fanfare(0.5);
    go('secret', { i: app.route.i, lv: task().lv, levelUp }, true);
  },

  drawer(d) {
    app.data.drawer = !!+d.v;
    save();
    if (app.data.drawer) {
      sfx.fanfare(0.2);
      render(true);
    } else ACTIONS.secretDone();
  },

  secretDone() {
    const { lv, levelUp } = app.route;
    if (levelUp) go('islanddone', { lv }, true);
    else ACTIONS.next();
  },

  islandDone() {
    sfx.tap();
    go('islanddone', { lv: task().lv }, true);
  },

  more() {
    sfx.tap();
    moreSheet();
  },

  again() {
    delete player().task[task().id];
    save();
    app.route.replay = true;
    app.route.win = null;
    app.ui = freshUi();
    render(true);
  },

  taskReset() {
    delete player().task[task().id];
    save();
    app.ui = freshUi();
    closeSheet(true);
    sfx.tap();
    render(true);
  },

  /* Truhe neu aufbauen, Tipps und Münze bleiben */
  rebuild() {
    const st = taskState(task());
    st.setup = 0;
    delete st.clear;
    delete st.duo;
    delete st.lay;
    save();
    app.ui = freshUi();
    closeSheet();
    sfx.tap();
    redrawTask();
  },

  askReplay(d) {
    openSheet(
      `<h2>${esc(t('lvReplayQ', { lv: t('lv')[+d.l] }))}</h2><p>${esc(t('lvReplayP'))}</p><div class="cta"><button class="btn ton" data-act="closeSheet">${t('cancel')}</button><button class="btn pri" data-act="replay" data-l="${d.l}">${t('lvReplayGo')}</button></div>`,
    );
  },

  replay(d) {
    const p = player();
    if (introDone()) p.intro = 1;
    LEVEL_TASKS[+d.l].forEach(x => {
      delete p.done[x.id];
      delete p.task[x.id];
    });
    save();
    closeSheet(true);
    sfx.tap();
    render(true);
  },
});

function redrawDemo() {
  const box = document.getElementById('demo');
  if (!box) return;
  const next = document.createElement('div');
  next.innerHTML = demoChest();
  patch(box, next.firstElementChild.innerHTML);
  patch(box.nextElementSibling, next.lastElementChild.innerHTML);
}

/** Welches der fünf Felder eines Riegels wurde getroffen? Ergibt [Reihe, Platz]. */
function fieldAt(el, e) {
  const { k } = el.dataset,
    f = e && e.target.dataset ? e.target.dataset.f : undefined,
    /* mit der Tastatur die Mitte */
    i = f === undefined ? 2 : +f;
  return k[0] === 'V' ? [i, +k[1]] : [+k[1], i];
}
