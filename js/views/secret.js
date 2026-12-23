import { captain, octopus } from '../art/figures.js';
import { t } from '../i18n/index.js';
import { sayButton } from '../ui/chrome.js';

/** Überraschung nach dem ersten Schatz: Die Truhe hat ein Geheimfach. */
export function viewSecret() {
  return `<main class="full sea secret"><div class="scenec"><i class="rays"></i><div class="flipc"><img src="./assets/img/chest-closed.webp" alt="" class="a"><img src="./assets/img/chest-drawer.webp" alt="" class="b"></div>${captain('peek l', 'worry')}${octopus('peek', 'happy')}</div>
    <div class="wcard"><div class="shead"><h1 data-say>${t('secretH')}</h1>${sayButton()}</div><p data-say>${t('secretP')}</p>
    <ol class="mini">${t('secretSteps')
      .map((s, i) => `<li><i>${i + 1}</i><span data-say>${s}</span></li>`)
      .join('')}</ol>
    <p class="note">${t('secretNote')}</p>
    <button class="btn pri wide" data-act="secretDone">${t('secretGo')}</button></div></main>`;
}
