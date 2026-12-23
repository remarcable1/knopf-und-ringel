import { boat, gull, waves } from '../art/figures.js';
import { barPicture } from '../chest/bar.js';
import { chestPicture } from '../chest/pictures.js';
import { LANGS } from '../config.js';
import { app } from '../core/state.js';
import { t } from '../i18n/index.js';
import { esc } from '../lib/text.js';
import { avatarPick, gameName, sayButton } from '../ui/chrome.js';
import { ic } from '../ui/icons.js';
import { logo } from '../art/logo.js';

const dots = step =>
  `<div class="wdots" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>`;

const languages = () =>
  `<div class="langs">${LANGS.map(l => `<button class="${app.data.lang === l ? 'on' : ''}" aria-pressed="${app.data.lang === l}" data-act="lang" data-l="${l}">${l.toUpperCase()}</button>`).join('')}</div>`;

const back = step =>
  `<button class="ib" data-act="wStep" data-s="${step}" aria-label="${esc(t('back'))}">${ic('back')}</button>`;

/** Schritt 1: die Geschichte. */
const stepStory = () => ({
  top: languages(),
  art: `<div class="tale">${gull('g1')}${gull('g2')}${boat('', 'worry', 'worry')}</div>`,
  card: `<div class="wbrand">${logo()}<span><b>${gameName()}</b><small>${t('tagline')}</small></span>${sayButton()}</div>
    <h1 data-say>${t('w1H')}</h1><p data-say>${t('w1P')}</p>
    <button class="btn pri wide" data-act="wStep" data-s="1">${t('w1Go')}</button>`,
});

/** Schritt 2: Ohne echte Truhe ergibt die App keinen Sinn. */
const stepChest = () => ({
  top: back(0),
  art: chestPicture('open', 'pic has-lids'),
  card: `<div class="shead"><h1 data-say>${t('w2H')}</h1>${sayButton()}</div><p data-say>${t('w2P')}</p>
    <p class="lbl" data-say>${t('lidQ')}</p>
    <div class="lids">${['arch', 'flat'].map(l => `<button data-act="lid" data-l="${l}">${chestPicture('closed', '', l === 'flat')}<b>${t(l)}</b></button>`).join('')}</div>
    <button class="btn txt wide" data-act="noChest">${t('noChest')}</button>`,
});

const stepName = () => ({
  top: back(1),
  art: `<div class="tale">${boat('', 'hello', 'happy')}</div>`,
  card: `<label for="nm"><h1>${t('nameQ')}</h1></label>
    <div class="field"><input id="nm" maxlength="14" autocomplete="off" value="${esc(app.form.name || '')}" placeholder="${esc(t('namePh'))}"></div>
    <p class="lbl">${t('pickPet')}</p>${avatarPick(app.form.av)}
    <button class="btn pri wide" data-act="wStep" data-s="3">${t('goOn')}</button>
    <button class="btn txt wide" data-act="restore">${t('rsHave')}</button>`,
});

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Schritt 4: Farben vergleichen. Wer andere Riegel hat, malt sie gleich hier um und bleibt in der Einführung. */
const stepColors = () =>
  app.form.paint
    ? {
        top: back(3),
        art: `<div class="ten paint">${NUMBERS.map(n => `<button data-act="color" data-n="${n}" aria-label="${esc(`${t('stick', { n })}, ${t('color')}`)}">${barPicture(n, 0)}<i>${ic('palette')}</i></button>`).join('')}</div>`,
        card: `<div class="shead"><h1 data-say>${t('w3PaintH')}</h1>${sayButton()}</div><p data-say>${t('w3PaintP')}</p>
    <button class="btn pri wide" data-act="start">${ic('check')}${t('w3Done')}</button>`,
      }
    : {
        top: back(2),
        art: `<div class="ten" aria-hidden="true">${NUMBERS.map(n => barPicture(n, 0)).join('')}</div>`,
        card: `<div class="shead"><h1 data-say>${t('w3H')}</h1>${sayButton()}</div><p data-say>${t('w3P')}</p>
    <button class="btn pri wide" data-act="start">${ic('check')}${t('w3Yes')}</button>
    <button class="btn ton wide" data-act="paint">${ic('palette')}${t('w3No')}</button>`,
      };

export function viewWelcome() {
  const step = app.form.step | 0,
    { top, art, card } = [stepStory, stepChest, stepName, stepColors][step]();
  return `<main class="welcome sea s${step}"><div class="wtop">${top}</div><div class="wart">${art}${waves()}</div><div class="wcard">${dots(step)}${card}</div></main>`;
}
