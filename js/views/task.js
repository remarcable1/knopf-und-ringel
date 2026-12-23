import { landscape } from '../art/scenes.js';
import { coin, gull } from '../art/figures.js';
import { barPicture } from '../chest/bar.js';
import { chestHTML, turnOf } from '../chest/chest.js';
import { coinFor, nextAfter, taskPhase } from '../core/progress.js';
import { render } from '../core/router.js';
import { app, player, taskState } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { symChar, t } from '../i18n/index.js';
import { ink } from '../lib/color.js';
import { patch, keepRhythm } from '../lib/dom.js';
import { esc } from '../lib/text.js';
import { sayButton } from '../ui/chrome.js';
import { crewName, figure } from '../ui/crew.js';
import { ic } from '../ui/icons.js';
import { colorOf } from '../ui/theme.js';
import { duoScene } from './duo.js';

/** Vor dem ersten Riegel muss die Truhe leer sein. Sonst liegt noch der vorige Schatz darin. */
export const needsClearing = x => !(taskState(x).setup | 0) && !taskState(x).clear;

const chip = (n, attrs = '', tag = 'span') =>
  `<${tag} class="chip" style="background:${colorOf(n)};color:${ink(colorOf(n))}" ${attrs}>${n}</${tag}>`;

export const barChip = (n, act) =>
  chip(n, `data-act="${act}" data-n="${n}" aria-label="${esc(t('stick', { n }))}"`, 'button');

/** Plätze ohne sichere Antwort: nicht vorgegeben und nicht ganz gezeigt. */
export const openSlots = x => x.open.filter(s => !((taskState(x).help || {})[s.k] >= 2));

/** Riegel, die noch zu vergeben sind. */
export const restRods = x => {
  const used = new Set(Object.values(taskState(x).lay || {}).map(s => s.rod));
  return openSlots(x)
    .map(s => s.rod)
    .filter(n => !app.ui.entry || !used.has(n))
    .sort((a, b) => a - b);
};

/** Riegel, die das Kind in der App nachgelegt hat. */
export const layList = x =>
  openSlots(x)
    .filter(s => (taskState(x).lay || {})[s.k])
    .map(s => ({ k: s.k, ax: s.ax, pos: s.pos, ...taskState(x).lay[s.k] }));

/** Riegel, die ganz sicher richtig liegen: Start und ganz gezeigte Tipps. */
export const sureList = x => x.sol.filter(s => !openSlots(x).includes(s));

/* ---------- Die Truhe ---------- */

export function taskChest(x) {
  const phase = taskPhase(x),
    st = taskState(x),
    { ui } = app,
    o = { bars: [], hl: ui.hl, pair: ui.pair, clash: ui.clash };
  if (phase === 'win' || phase === 'done') {
    o.bars = x.sol.map((s, j) => ({ s, kind: (x.mask >> j) & 1 ? 'given' : 'sol' }));
    o.tap = ui.opened;
    o.state = ui.opened ? '' : ui.anim === 'close' ? 'shut closing' : 'shut';
  } else if (phase === 'setup') {
    const n = st.setup | 0;
    if (!needsClearing(x))
      o.bars = x.clues.slice(0, n + 1).map((s, i) => ({ s, cls: i === n ? 'now in' : '' }));
    o.ask = false;
  } else if (phase === 'duo') {
    if (st.duo < 5) o.half = st.duo === 2 ? 'box' : 'lid';
    o.ask = false;
    o.bars = x.clues.map(s => ({ s }));
  } else {
    o.tap = true;
    /* „Alle zeigen“: Die restlichen Riegel kommen einer nach dem anderen */
    const from = ui.anim && ui.anim.from !== undefined ? ui.anim.from : 99;
    o.bars = x.clues.map((s, i) => ({ s, cls: i >= from ? 'in' : '', delay: (i - from) * 170 }));
    for (const s of openSlots(x))
      if ((st.help || {})[s.k] && !(ui.entry && (st.lay || {})[s.k])) o.bars.push({ s, kind: 'help1' });
    for (const s of x.open)
      if ((st.help || {})[s.k] >= 2) o.bars.push({ s, kind: 'help2', cls: ui.anim === s.k ? 'in' : '' });
    if (ui.entry || ui.clash)
      layList(x).forEach(s =>
        o.bars.push({
          s,
          kind: 'mine',
          cls: `${ui.anim === s.k ? 'in' : ''}${(ui.bad || []).includes(s.k) ? ' bad' : ''}`,
        }),
      );
  }
  return `<div class="fold">${chestHTML(o)}</div>`;
}

/** Unter der Truhe: Einlegen noch einmal zeigen, Partner erklären, Regel nachschauen. */
function underChest(x) {
  const phase = taskPhase(x),
    { ui } = app;
  if (phase === 'win' || phase === 'duo') return '';
  if (phase === 'done')
    return `<button class="pill" data-act="peek">${ic('eye')}${t(ui.opened ? 'peekShut' : 'peekOpen')}</button>`;
  if (phase === 'setup')
    return needsClearing(x)
      ? ''
      : `<button class="pill" data-act="replayBar">${ic('redo')}${t('showAgain')}</button>`;
  if (ui.pair)
    return `<p class="pairp" role="status"><b>${t('pairP')}</b><button class="ib" data-act="pairOff" aria-label="${esc(t('close'))}">${ic('close')}</button></p>`;
  return `<button class="pill" data-act="fits">${ic('ring')}${t('fitsQ')}</button>`;
}

/* ---------- Was ist zu tun? ---------- */

/** Woran man erkennt, dass der Riegel richtig liegt: welches Zeichen man sieht und wo die Zahl steht. */
const facts = s =>
  `<div class="facts"><span class="fpic ${s.ax}">${barPicture(s.rod, s.side, turnOf(s))}</span><ul><li><i class="sym">${symChar(s.side)}</i><span data-say>${t(s.side === 0 ? 'seeCircle' : 'seeTriangle')}</span></li>
    <li><i class="ar d${(turnOf(s) + 180) % 360}">${ic('arrow')}</i><span data-say>${t(s.ax === 'H' ? (s.flip ? 'nLeft' : 'nRight') : s.flip ? 'nBottom' : 'nTop')}</span></li></ul></div>`;

/* ---------- Wer spricht gerade? ---------- */

/** Käpt'n Knopf hilft bei der Truhe, Krake Ringel beim Deckel. Beim Knobeln wechseln sie sich ab. */
function speaker(x) {
  const phase = taskPhase(x),
    st = taskState(x),
    { ui } = app;
  if (phase === 'win') return app.route.win.coin > 0 ? [0, 'happy'] : [1, 'hello'];
  if (phase === 'done') return [0, 'happy'];
  if (phase === 'duo')
    return [
      [0, 'hello'],
      [0, 'point'],
      [1, 'hello'],
      [1, 'point'],
      [0, 'happy'],
    ][st.duo - 1];
  if (phase === 'setup')
    return needsClearing(x) ? [0, 'hello'] : [x.clues[st.setup | 0].ax === 'H' ? 0 : 1, 'point'];
  if (ui.clash) return [1, 'worry'];
  if (ui.entry) return [1, 'look'];
  return [x.n % 2, openSlots(x).length ? 'think' : 'happy'];
}

/** Die Figur steht oben auf der Karte. Nach einem Schatz jubeln beide, und die Möwe geht leer aus. */
function guide(x) {
  /* Bei der Rollenverteilung stehen beide schon groß im Bild */
  if (cover(x)) return '';
  const [who, mood] = speaker(x);
  return app.route.win && app.route.win.coin > 0
    ? `${figure(0, 'happy', 'f')}${figure(1, 'happy', 'f two')}${gull('flee')}`
    : figure(who, mood, 'f');
}

const head = (title, text, lead = '') =>
  `<div class="hrow">${lead}<div>${crewName(speaker(TASKS[app.route.i])[0])}<h2 data-say>${title}</h2><p data-say>${text}</p></div>${sayButton()}</div>`;

function setupDock(x) {
  const st = taskState(x);
  if (needsClearing(x))
    return `${head(t('clearH'), t('clearP'))}<div class="cta"><button class="btn ton" data-act="duoStart">${ic('duo')}${t('duoShort')}</button><button class="btn pri" data-act="cleared">${ic('check')}${t('clearGo')}</button></div>`;
  const n = st.setup | 0,
    total = x.clues.length,
    s = x.clues[n],
    where =
      s.ax === 'H'
        ? t(s.pos === 0 ? 'putH1' : s.pos === 4 ? 'putH5' : 'putH', { n: s.pos + 1 })
        : t('putV', { n: s.pos + 1 });
  return `${head(t('takeRod', { n: s.rod }), where, chip(s.rod))}${facts(s)}
    <div class="lrow"><span class="count" role="img" aria-label="${esc(t('setupStep', { a: n + 1, b: total }))}">${x.clues.map((_, i) => `<i class="${i < n ? 'past' : i === n ? 'on' : ''}"></i>`).join('')}</span>${total - n > 1 ? `<button class="lnk" data-act="showAll">${t('showAllS')}</button>` : ''}</div>
    <div class="cta"><button class="btn ton sq" data-act="stepBack" aria-label="${esc(t('back'))}">${ic('back')}</button><button class="btn pri" data-act="placed">${ic('check')}${t(total - n > 1 ? 'placedNext' : 'placedLast')}</button></div>`;
}

function solveDock(x) {
  const n = openSlots(x).length;
  if (!n)
    return `${head(t('solveAllH'), t('solveAllP'))}<div class="cta"><button class="btn pri" data-act="check">${ic('chest')}${t('check')}</button></div>`;
  return `${head(t('solveH'), t(n === 1 ? 'solveP1' : 'solveP', { n }))}
    <div class="rest"><p class="lbl">${t('left')}</p><div class="tray">${restRods(x)
      .map(r => barChip(r, 'rod'))
      .join('')}</div></div>
    <div class="cta"><button class="btn ton" data-act="tip">${ic('bulb')}${t('tip')}</button><button class="btn pri" data-act="check">${ic('chest')}${t('check')}</button></div>`;
}

/** Der Deckel klemmt: Das Kind zeigt der App, wie es gelegt hat. */
function entryDock(x) {
  const slots = openSlots(x),
    left = slots.length - layList(x).length;
  return `${head(t('entryH'), t(left ? 'entryP' : 'entryFull', { n: left }))}
    <div class="cta"><button class="btn ton sq" data-act="entryOff" aria-label="${esc(t('back'))}">${ic('back')}</button><button class="btn pri" data-act="entryCheck"${left ? ' disabled' : ''}>${ic('eye')}${t('entryGo')}</button></div>`;
}

function clashDock() {
  const n = app.ui.clash.length;
  if (app.ui.bad)
    return `${head(t(app.ui.bad.length === 1 ? 'badH1' : 'badH', { n: app.ui.bad.length }), t('badP'))}<div class="cta"><button class="btn pri" data-act="entryDone">${t('keepOn')}</button></div>`;
  return `${head(t(n === 1 ? 'clashH1' : 'clashH', { n }), t('clashP'))}
    <div class="cta col"><button class="btn pri wide" data-act="entryDone">${t('clashFix')}</button><button class="btn ton wide" data-act="showBad">${ic('bulb')}${t('clashBad')}</button></div>`;
}

/** Funkspiel: Ein Kind sieht nur eine Hälfte und sagt an, das andere legt. */
function duoDock(x) {
  const { duo } = taskState(x),
    ax = duo === 2 ? 'H' : 'V';
  if (duo === 1 || duo === 3) {
    const second = duo === 3;
    return `${head(t(second ? 'duoSwapH' : 'duoH'), t(second ? 'duoSwapP' : 'duoP'))}
      <div class="cta"><button class="btn ton sq" data-act="duoBack" aria-label="${esc(t('back'))}">${ic('back')}</button><button class="btn pri" data-act="duoNextStep">${ic('eye')}${t(second ? 'duoShowLid' : 'duoShowBox')}</button></div>`;
  }
  if (duo === 5)
    return `${head(t('duoCheckH'), t('duoCheckP'))}
      <div class="cta col"><button class="btn pri wide" data-act="duoEnd" data-ok="1">${ic('check')}${t('duoOk')}</button><button class="btn ton wide" data-act="duoEnd">${t('duoFix')}</button></div>`;
  const numberAt = s => t(ax === 'H' ? (s.flip ? 'sLeft' : 'sRight') : s.flip ? 'sBottom' : 'sTop'),
    list = x.clues.filter(s => s.ax === ax);
  const rows = list
    .map(
      s =>
        `<li>${chip(s.rod)}<span>${t(ax === 'H' ? 'row' : 'col', { n: s.pos + 1 })}</span><b>${symChar(s.side)}</b><span>${numberAt(s)}</span></li>`,
    )
    .join('');
  /* Ein Beispiel zum Nachsprechen: So merkt man, was alles gesagt werden muss */
  const s = list[0],
    example =
      s &&
      t('duoEx', {
        x: `${t('stick', { n: s.rod })}, ${t(ax === 'H' ? 'row' : 'col', { n: s.pos + 1 })}, ${t(s.side ? 'triangle' : 'circle')}, ${numberAt(s)}`,
      });
  return `${head(t(ax === 'H' ? 'duoBoxH' : 'duoLidH'), `${t('duoSayP')}${example ? ` ${example}` : ''}`)}<ul class="radio">${rows || `<li>${t('duoNone')}</li>`}</ul>
    <div class="cta"><button class="btn ton sq" data-act="duoBack" aria-label="${esc(t('back'))}">${ic('back')}</button><button class="btn pri" data-act="duoNextStep">${ic('check')}${t('duoLaid')}</button></div>`;
}

function endDock(x, phase) {
  const next = nextAfter(x),
    nextButton = next
      ? `<button class="btn pri wide" data-act="next">${t('next', { n: next.n })}</button>`
      : `<button class="btn pri wide" data-act="toMap">${t('toMap')}</button>`;
  if (phase === 'win') {
    const { coin: c, levelUp, secret } = app.route.win,
      go = secret ? 'secret' : levelUp ? 'islandDone' : '';
    return `<div class="win">${coin(c, '', 'big')}<h2 data-say>${c > 0 ? t('winH')[x.n % 3] : t('seen')}</h2><p data-say>${t(`win${c}`)}</p><div class="cta col">${go ? `<button class="btn pri wide" data-act="${go}">${t(secret ? 'onwardSecret' : 'onward')}</button>` : `${nextButton}<button class="btn txt wide" data-act="overview">${t('overview')}</button>`}</div></div>`;
  }
  const c = player().done[x.id].coin | 0;
  return `<div class="win still">${coin(c, '', 'big')}<h2>${t(c > 0 ? 'solved' : 'seen')}</h2><p>${c === 3 ? '' : t(c > 0 ? 'betterP' : 'win0')}</p><div class="cta col">${nextButton}<button class="btn ton wide" data-act="again">${ic('redo')}${t('again')}</button></div></div>`;
}

export function taskDock(x) {
  const phase = taskPhase(x);
  if (phase === 'setup') return setupDock(x);
  if (phase === 'duo') return duoDock(x);
  if (phase === 'solve') return app.ui.clash ? clashDock() : app.ui.entry ? entryDock(x) : solveDock(x);
  return endDock(x, phase);
}

/* ---------- Rahmen ---------- */

const stepIndex = x =>
  ({ setup: 0, duo: 0, solve: app.ui.entry || app.ui.clash ? 2 : 1, win: 3, done: 3 })[taskPhase(x)];

const stepsHTML = si =>
  t('ph')
    .map(
      (s, i) =>
        `<span class="${i === si ? 'on' : i < si ? 'past' : ''}"><i>${i < si ? ic('check') : i + 1}</i>${s}</span>`,
    )
    .join('');

/** Die Münze, die gerade noch drin ist. So sieht man, was ein Tipp kostet. */
function coinLeft(x) {
  const phase = taskPhase(x);
  if (phase === 'win' || phase === 'done') return '';
  const c = coinFor(x);
  return `<span class="left" role="img" aria-label="${esc(t('coinLeft', { c: t('coinName')[c] }))}">${coin(c)}</span>`;
}

const cover = x => taskPhase(x) === 'duo' && [1, 3].includes(taskState(x).duo);

const stage = x =>
  cover(x) ? `<div class="cover">${duoScene(taskState(x).duo === 3 ? 1 : 0)}</div>` : taskChest(x);

export function viewTask() {
  const x = TASKS[app.route.i];
  return `<main class="view task at${x.lv}"><div class="thd"><header class="tbar">
      <button class="ib" data-act="overview" aria-label="${esc(t('back'))}">${ic('back')}</button>
      <h1>${t('task', { n: x.n })}<small>${t('lv')[x.lv]}</small></h1>
      <span id="left">${coinLeft(x)}</span>
      <button class="ib" data-act="more" aria-label="${esc(t('more'))}">${ic('more')}</button></header>
    <div class="steps" id="steps">${stepsHTML(stepIndex(x))}</div></div>
    <div class="bbox">${landscape(x.lv)}<div id="chest">${stage(x)}</div><div class="under" id="under">${underChest(x)}</div></div>
    <div class="side"><div class="guide" id="guide" aria-hidden="true">${guide(x)}</div><section class="dock" id="dock">${taskDock(x)}</section></div></main>`;
}

export function redrawTask() {
  const x = TASKS[app.route.i],
    el = id => document.getElementById(id);
  if (!el('chest')) return render(false);
  /* Bewegte Riegel immer neu einsetzen, sonst startet ihre Bewegung nicht */
  el('chest')
    .querySelectorAll('.pieces')
    .forEach(p => p.replaceChildren());
  const focus = el('chest').contains(document.activeElement) ? document.activeElement : null,
    place = focus && focus.dataset.k;
  patch(el('chest'), stage(x));
  /* Aus einem Platz kann ein anderer geworden sein, dann darf er nicht markiert bleiben */
  if (focus && focus.dataset.k !== place) focus.blur();
  patch(el('under'), underChest(x));
  const dock = document.createElement('div');
  dock.innerHTML = taskDock(x);
  if (el('dock').innerHTML !== dock.innerHTML) {
    el('dock').innerHTML = dock.innerHTML;
    el('dock').classList.remove('swap');
    void el('dock').offsetWidth;
    el('dock').classList.add('swap');
  }
  patch(el('guide'), guide(x));
  patch(el('steps'), stepsHTML(stepIndex(x)));
  patch(el('left'), coinLeft(x));
  keepRhythm();
  settle(x);
}

/** Ist ein Riegel angekommen, liegt er fest und lässt sich antippen. Beim Aufbauen ist das nicht nötig. */
let settling = 0;
function settle(x) {
  const { anim } = app.ui,
    { route } = app;
  clearTimeout(settling);
  app.ui.anim = null;
  if (!anim || anim === 'close') return;
  const wait = anim.from === undefined ? 0 : (x.clues.length - 1 - anim.from) * 170;
  settling = setTimeout(() => {
    const chest = document.getElementById('chest');
    if (app.route === route && chest) patch(chest, stage(x));
  }, wait + 1250);
}
