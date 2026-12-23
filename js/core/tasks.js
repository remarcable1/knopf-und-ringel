import { TASK_DATA } from './task-data.js';

/* ax H: Riegel in der Truhe, Reihe 1 hinten am Scharnier. ax V: Riegel im Deckel, Platz 1 links.
   side: 0 = Kreis, 1 = Dreieck zeigt zum Kind. flip 0: Zahl links (Truhe) oder unten am Scharnier (Deckel). */
export const TASKS = TASK_DATA.map((r, i) => ({
  id: r[0],
  lv: r[1],
  n: i + 1,
  mask: r[3],
  sol: r[2].map((s, j) => ({
    k: (j < 5 ? 'H' : 'V') + (j % 5),
    ax: j < 5 ? 'H' : 'V',
    pos: j % 5,
    rod: s[0],
    side: s[1],
    flip: s[2],
  })),
}));

/* Erst die Truhe füllen, dann den Deckel: So steht sie beim Aufbauen am sichersten. */
TASKS.forEach(t => {
  t.clues = t.sol.filter((s, j) => (t.mask >> j) & 1);
  t.open = t.sol.filter((s, j) => !((t.mask >> j) & 1));
});

export const LEVEL_TASKS = [0, 1, 2, 3, 4].map(l => TASKS.filter(t => t.lv === l));
