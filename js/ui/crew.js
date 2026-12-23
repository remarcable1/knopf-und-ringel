import { captain, octopus } from '../art/figures.js';
import { t } from '../i18n/index.js';

/* Käpt'n Knopf (0) kümmert sich um die Truhe, Krake Ringel (1) um den Deckel. */
export const figure = (who, mood, cls = '') => (who ? octopus : captain)(cls, mood);

/** Eine Figur sagt etwas: Sprechblase mit Namen. */
export const speech = (who, text, mood = 'hello') =>
  `<div class="talk w${who}"><div class="bubble2"><small>${t('who')[who]}</small><p data-say>${text}</p></div>${figure(who, mood)}</div>`;

export const crewName = who => `<small class="who">${t('who')[who]}</small>`;
