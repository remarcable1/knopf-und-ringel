import { captain, octopus } from '../art/figures.js';
import { chestPicture } from '../chest/pictures.js';
import { app } from '../core/state.js';
import { t } from '../i18n/index.js';
import { sayButton } from '../ui/chrome.js';
import { ic } from '../ui/icons.js';

const page = (cls, pictures, moods, card) =>
  `<main class="full sea secret ${cls}"><div class="scenec"><i class="rays"></i><div class="flipc">${pictures}</div>${captain('peek l', moods[0])}${octopus('peek', moods[1])}</div><div class="wcard">${card}</div></main>`;

const head = key => `<div class="shead"><h1 data-say>${t(key)}</h1>${sayButton()}</div>`;

/** Nicht jede Truhe hat ein Geheimfach. Das Kind probiert es aus, die App merkt sich die Antwort. */
const ask = () =>
  page(
    'ask',
    chestPicture('closed', 'a'),
    ['think', 'think'],
    `${head('drawerH')}<p data-say>${t('drawerP')}</p>
    <button class="btn pri wide" data-act="drawer" data-v="1">${ic('check')}${t('drawerYes')}</button>
    <button class="btn ton wide" data-act="drawer" data-v="0">${t('drawerNo')}</button>`,
  );

/** Überraschung nach dem ersten Schatz: Die Truhe hat ein Geheimfach. */
export function viewSecret() {
  if (app.data.drawer === null) return ask();
  return page(
    '',
    chestPicture('closed', 'a') + chestPicture('drawer', 'b'),
    ['worry', 'happy'],
    `${head('secretH')}<p data-say>${t('secretP')}</p>
    <ol class="mini">${t('secretSteps')
      .map((s, i) => `<li><i>${i + 1}</i><span data-say>${s}</span></li>`)
      .join('')}</ol>
    <p class="note">${t('secretNote')}</p>
    <button class="btn pri wide" data-act="secretDone">${t('secretGo')}</button>`,
  );
}
