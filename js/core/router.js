import { ACTIONS } from '../actions/registry.js';
import { REDUCED_MOTION, TABS } from '../config.js';
import { app, freshUi } from './state.js';
import { keepRhythm, patch } from '../lib/dom.js';
import { stopSpeaking } from '../lib/speech.js';
import { closeSheet, sheetOpen } from '../ui/sheet.js';
import { viewBars } from '../views/bars.js';
import { viewHome } from '../views/home.js';
import { islandDoneEffects, viewIslandDone } from '../views/island-done.js';
import { viewIsland } from '../views/island.js';
import { viewRules } from '../views/rules.js';
import { viewSecret } from '../views/secret.js';
import { viewTask } from '../views/task.js';
import { viewWelcome } from '../views/welcome.js';

const VIEWS = {
  home: viewHome,
  island: viewIsland,
  task: viewTask,
  secret: viewSecret,
  islanddone: viewIslandDone,
  bars: viewBars,
  rules: viewRules,
};

function draw(anim) {
  const view = app.data.players.length ? VIEWS[app.route.view] || viewHome : viewWelcome;
  const el = document.getElementById('app');
  if (anim) el.innerHTML = view(true);
  else patch(el, view(false));
  app.drawn = app.route;
  keepRhythm();
  if (view === viewIslandDone && anim) islandDoneEffects();
  if (view === viewIsland) setTimeout(() => (app.just = null), 1500);
}

export function render(anim) {
  if (anim && document.startViewTransition && !REDUCED_MOTION) {
    try {
      const vt = document.startViewTransition(() => {
        draw(true);
        scrollTo(0, 0);
      });
      ['ready', 'finished', 'updateCallbackDone'].forEach(k => vt[k] && vt[k].catch(() => {}));
      return;
    } catch (e) {}
  }
  draw(anim);
  if (anim) scrollTo(0, 0);
}

const historyState = () => ({
  view: app.route.view,
  i: app.route.i,
  lv: app.route.lv,
  from: app.route.from,
});

export function go(view, par, replace) {
  stopSpeaking();
  closeSheet(true);
  const prev = app.route;
  app.route = { view, ...par, from: replace ? prev.from : prev.view };
  app.ui = freshUi();
  try {
    if (replace || (TABS.includes(prev.view) && TABS.includes(view)))
      history.replaceState(historyState(), '');
    else history.pushState(historyState(), '');
  } catch (e) {}
  render(true);
}

window.addEventListener('popstate', e => {
  /* Zurück schließt zuerst, was offen ist */
  const overlay = document.getElementById('pov') ? ACTIONS.printClose : sheetOpen() ? closeSheet : null;
  if (overlay) {
    overlay();
    try {
      history.pushState(historyState(), '');
    } catch (_) {}
    return;
  }
  closeSheet(true);
  app.route = { view: 'home', ...(e.state || {}) };
  app.ui = freshUi();
  render(true);
});
