import { coin, pet } from '../art/figures.js';
import { NAME } from '../config.js';
import { coinsOf } from '../core/progress.js';
import { app, player } from '../core/state.js';
import { t } from '../i18n/index.js';
import { canSpeak } from '../lib/speech.js';
import { esc } from '../lib/text.js';
import { avatar, ic } from './icons.js';
import { logo } from '../art/logo.js';

export const gameName = () => esc(NAME[app.data.lang]);

/** Gold, Silber und Bronze mit Anzahl. */
export function purse(counts) {
  const [, b, s, g] = counts;
  return `<span class="purse" role="img" aria-label="${esc(t('purse', { g, s, b }))}">${[
    [3, g],
    [2, s],
    [1, b],
  ]
    .map(([v, n]) => `<i>${coin(v)}${n}</i>`)
    .join('')}</span>`;
}

export function topBar() {
  return `<header class="top">
    <button class="wm" data-act="tab" data-v="home" aria-label="${esc(t('toHome'))}">${logo()}<span>${gameName()}</span></button>
    <div class="topr">
      <button class="ib" data-act="settings" aria-label="${esc(t('settings'))}">${ic('gear')}</button>
      <button data-act="profile" aria-label="${esc(t('players'))}">${avatar(player())}</button>
    </div>
  </header>`;
}

export const myPurse = () => purse(coinsOf(player()));

export function navBar() {
  const on = app.route.view === 'island' ? 'home' : app.route.view;
  return `<nav class="nav"><div class="in">${[
    ['home', 'map', 'navMap'],
    ['bars', 'bars', 'navBars'],
    ['rules', 'book', 'navRules'],
  ]
    .map(
      ([view, icon, label]) =>
        `<button class="${on === view ? 'on' : ''}" data-act="tab" data-v="${view}"${on === view ? ' aria-current="page"' : ''}><i>${ic(icon)}</i>${t(label)}</button>`,
    )
    .join('')}</div></nav>`;
}

export function avatarPick(sel) {
  return `<div class="shapes" id="avpick">${[0, 1, 2, 3, 4, 5]
    .map(
      i =>
        `<button type="button" class="${i === sel ? 'on' : ''}" data-act="av" data-i="${i}" aria-label="${esc(t('pets')[i])}">${pet(i)}</button>`,
    )
    .join('')}</div>`;
}

/** Lautsprecher: liest alles vor, was im selben Kasten mit data-say markiert ist. */
export const sayButton = () =>
  canSpeak()
    ? `<button class="ib say" data-act="say" aria-label="${esc(t('say'))}">${ic('speaker')}</button>`
    : '';
