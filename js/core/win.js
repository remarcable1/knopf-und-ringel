import { levelSolved } from './progress.js';
import { app, player, save } from './state.js';
import { LEVEL_TASKS, TASKS } from './tasks.js';
import { sfx } from '../lib/feedback.js';
import { closeSheet } from '../ui/sheet.js';
import { confetti } from '../ui/toast.js';
import { redrawTask } from '../views/task.js';

/** Schatz gesichert. coin: 3 Gold, 2 Silber, 1 Bronze, 0 = Lösung nur angesehen. */
export function win(coin) {
  const x = TASKS[app.route.i],
    p = player(),
    before = p.done[x.id],
    full = () => levelSolved(x.lv) === LEVEL_TASKS[x.lv].length,
    was = full();
  p.done[x.id] = { coin: Math.max(coin, before ? before.coin | 0 : 0) };
  delete p.task[x.id];
  const levelUp = full() && !was;
  if (x.lv === 0 && full()) p.intro = 1;
  const secret = coin > 0 && !p.secret && app.data.drawer !== false;
  if (secret) p.secret = 1;
  save();
  app.route.win = { coin, levelUp, secret };
  app.route.replay = false;
  app.just = x.id;
  Object.assign(app.ui, {
    hl: null,
    pair: null,
    clash: null,
    bad: null,
    entry: false,
    anim: 'close',
  });
  closeSheet();
  redrawTask();
  if (coin > 0) {
    sfx.close();
    sfx.coins(coin);
    setTimeout(confetti, 700);
  }
}
