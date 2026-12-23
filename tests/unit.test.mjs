import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { expected } from '../tools/release.mjs';

const store = new Map();
globalThis.localStorage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k),
};

const { RODS } = await import('../js/config.js');
const { TASKS, LEVEL_TASKS } = await import('../js/core/tasks.js');
const { fitsLike, pat } = await import('../js/core/progress.js');
const { normalize } = await import('../js/core/state.js');
const { I18N } = await import('../js/i18n/index.js');
const { clashes } = await import('../js/chest/chest.js');
const { PRINT_TEXTS } = await import('../js/print/texts.js');

test('105 Schätze mit eindeutigen Kennungen', () => {
  assert.equal(TASKS.length, 105);
  assert.equal(new Set(TASKS.map(t => t.id)).size, 105);
  assert.equal(LEVEL_TASKS.flat().length, 105);
});

test('jede Lösung schließt: überall trifft ein Knopf auf einen Ring', () => {
  for (const task of TASKS) {
    assert.deepEqual(
      task.sol.map(s => s.rod).sort((a, b) => a - b),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    );
    const rows = task.sol.filter(s => s.ax === 'H');
    const cols = task.sol.filter(s => s.ax === 'V');
    for (const h of rows)
      for (const v of cols)
        assert.notEqual(
          pat(h.rod, h.side, h.flip)[v.pos],
          pat(v.rod, v.side, v.flip)[h.pos],
          `Aufgabe ${task.n}, Reihe ${h.pos + 1}, Spalte ${v.pos + 1}`,
        );
  }
});

test('die App erkennt, wo es klemmt', () => {
  for (const task of TASKS) {
    assert.equal(clashes(task.sol).length, 0);
    /* einen gesuchten Riegel umdrehen: Es klemmt genau in seiner Reihe oder Spalte */
    const s = task.open[0];
    for (const [side, flip] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]) {
      const other = { ...s, side, flip };
      const found = clashes(task.sol.map(q => (q === s ? other : q)));
      assert.equal(found.length === 0, fitsLike(s, other), `Schatz ${task.n}`);
      for (const [r, c] of found) assert.equal(s.ax === 'H' ? r : c, s.pos);
    }
  }
});

/** Alle Lösungen einer Aufgabe, gezählt nach dem Muster aus Knöpfen und Ringen. */
function solutions(task) {
  const placed = Object.fromEntries(task.clues.map(s => [s.k, s]));
  const free = Object.keys(RODS)
    .map(Number)
    .filter(r => !task.clues.some(s => s.rod === r));
  const open = task.open.map(s => s.k);
  const found = [];
  const fits = (key, pattern) => {
    for (const [other, s] of Object.entries(placed))
      if (other[0] !== key[0] && pattern[+other[1]] === pat(s.rod, s.side, s.flip)[+key[1]]) return false;
    return true;
  };
  const step = left => {
    if (!left.length) return found.push(open.map(k => ({ ...placed[k] })));
    /* den Platz mit den wenigsten Möglichkeiten zuerst */
    let best = null;
    for (const key of left) {
      const options = [];
      for (const rod of free) {
        if (Object.values(placed).some(s => s.rod === rod)) continue;
        const seen = new Set();
        for (const side of [0, 1])
          for (const flip of [0, 1]) {
            const p = pat(rod, side, flip);
            if (!seen.has(p) && fits(key, p)) options.push({ rod, side, flip });
            seen.add(p);
          }
      }
      if (!best || options.length < best.options.length) best = { key, options };
      if (!options.length) return;
    }
    for (const o of best.options) {
      placed[best.key] = o;
      step(left.filter(k => k !== best.key));
      delete placed[best.key];
    }
  };
  step(open);
  return found;
}

test('jede Aufgabe hat genau eine Lösung', () => {
  for (const task of TASKS) {
    const all = solutions(task);
    assert.equal(all.length, 1, `Aufgabe ${task.n} hat ${all.length} Lösungen`);
    all[0].forEach((s, i) => assert.ok(fitsLike(task.open[i], s), `Aufgabe ${task.n}`));
  }
});

test('Texte sind in allen Sprachen vollständig', () => {
  const shape = v =>
    Array.isArray(v)
      ? v.map(shape)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
        : typeof v === 'function'
          ? 'fn'
          : [...String(v).matchAll(/\{\w+\}/g)]
              .map(m => m[0])
              .sort()
              .join();
  for (const lang of ['en', 'fr', 'es'])
    assert.deepEqual(shape(PRINT_TEXTS[lang]), shape(PRINT_TEXTS.de), lang);
  for (const lang of ['en', 'fr', 'es'])
    for (const key of new Set([...Object.keys(I18N.de), ...Object.keys(I18N[lang])]))
      assert.deepEqual(shape(I18N[lang][key]), shape(I18N.de[key]), `${lang}: ${key}`);
});

test('beschädigte Spielstände werden repariert', () => {
  const s = normalize({ players: [null, { id: 'a', name: 'Mia', done: 3 }], colors: ['x'] });
  assert.equal(s.players.length, 1);
  assert.equal(s.active, 'a');
  assert.equal(s.colors.length, 10);
});

test('Version, Dateiliste und Name sind überall eingetragen (sonst: npm run release)', () => {
  for (const [file, content] of Object.entries(expected()))
    assert.equal(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), content, file);
});
