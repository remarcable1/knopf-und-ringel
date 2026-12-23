import { RODS } from '../config.js';
import { app, player, save, taskState } from './state.js';
import { LEVEL_TASKS, TASKS } from './tasks.js';
import { t } from '../i18n/index.js';

/** Knöpfe (1) und Ringe (0) eines Riegels in der Reihenfolge der Plätze 1 bis 5. */
export const pat = (rod, side, flip) => {
  const p = RODS[rod][side];
  return flip ? p.split('').reverse().join('') : p;
};

/** Passt b genauso wie a? Manche Riegel sind symmetrisch, dann ist die Drehung egal. */
export const fitsLike = (a, b) =>
  a.rod === b.rod && pat(a.rod, a.side, a.flip) === pat(b.rod, b.side, b.flip);

export const doneCoin = x => (player().done[x.id] ? player().done[x.id].coin | 0 : -1);

export const levelSolved = l => LEVEL_TASKS[l].filter(x => player().done[x.id]).length;

/** Gold, Silber und Bronze zählen. */
export const coinsOf = (p, tasks = TASKS) =>
  tasks.reduce(
    (n, x) => {
      const d = p.done[x.id];
      if (d) n[d.coin | 0]++;
      return n;
    },
    [0, 0, 0, 0],
  );

/* Der Übungsstrand bleibt geschafft, auch wenn er später neu gespielt wird */
export const introDone = () => levelSolved(0) === LEVEL_TASKS[0].length || !!player().intro;

export function isOpen(x) {
  if (player().done[x.id]) return true;
  const undone = LEVEL_TASKS[x.lv].filter(y => !player().done[y.id]),
    i = undone.indexOf(x);
  return x.lv === 0 ? i === 0 : introDone() && i < 3;
}

export const nextTask = () => TASKS.find(x => !player().done[x.id] && isOpen(x)) || null;

export const nextAfter = x => TASKS.slice(x.n).find(y => !player().done[y.id] && isOpen(y)) || nextTask();

/** Wie oft hat die App geholfen? Ein zweiter Blick auf denselben Platz zählt nicht noch einmal. */
export const helpCount = x => Object.keys(taskState(x).help || {}).length + (taskState(x).wrong | 0);

export const coinFor = x => Math.max(1, 3 - helpCount(x));

/** Der Platz, über den man am meisten weiß: Dort lohnt sich ein Tipp zuerst. */
export function bestSlot(x) {
  const help = taskState(x).help || {},
    known = k => x.clues.some(s => s.k === k) || !!help[k];
  let best = null;
  x.open.forEach(s => {
    if (help[s.k] >= 2) return;
    const k = [0, 1, 2, 3, 4].filter(i => known((s.ax === 'H' ? 'V' : 'H') + i)).length,
      value = k - (help[s.k] ? 0.5 : 0);
    if (!best || value > best.value) best = { s, k, value };
  });
  return best;
}

export function taskPhase(x) {
  if (app.route.win) return 'win';
  if (player().done[x.id] && !app.route.replay) return 'done';
  const st = taskState(x);
  if (st.duo) return 'duo';
  return (st.setup | 0) >= x.clues.length ? 'solve' : 'setup';
}

export function newPlayer(name, av) {
  const p = {
    id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e3),
    name: (name || '').trim().slice(0, 14) || t('player') + ' ' + (app.data.players.length + 1),
    av: av || 0,
    done: {},
    task: {},
  };
  app.data.players.push(p);
  app.data.active = p.id;
  save();
  return p;
}
