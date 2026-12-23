import { APP_VERSION, LANGS, MW_URL, NAME } from '../config.js';
import { app, player } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { esc } from '../lib/text.js';
import { avatarPick } from '../ui/chrome.js';
import { avatar, ic } from '../ui/icons.js';
import { openSheet } from '../ui/sheet.js';

const segment = (label, options) =>
  `<div class="setrow"><span>${label}</span><span class="seg">${options
    .map(
      ([on, act, attr, text]) =>
        `<button class="${on ? 'on' : ''}" aria-pressed="${!!on}" data-act="${act}" ${attr}>${text}</button>`,
    )
    .join('')}</span></div>`;

const onOff = (label, value, act) =>
  segment(
    label,
    [1, 0].map(v => [!!value === !!v, act, `data-v="${v}"`, t(v ? 'on' : 'off')]),
  );

/** Wer spielt? Nur Kinder wählen und anlegen, sonst nichts. */
export function profileSheet(adding) {
  const active = player();
  const rows = app.data.players
    .map(
      p =>
        `<div class="prow${p.id === active.id ? ' on' : ''}"><button class="pmain" data-act="switch" data-id="${p.id}">${avatar(p)}<span>${esc(p.name)}<small>${t('solvedOf', { a: Object.keys(p.done).length, b: TASKS.length })}</small></span></button></div>`,
    )
    .join('');
  let add;
  if (adding)
    add = `<div class="field"><input id="nm2" maxlength="14" autocomplete="off" aria-label="${esc(t('nameQ'))}" placeholder="${esc(t('namePh'))}"></div>${avatarPick(app.form.av)}<div class="stack"><button class="btn pri wide" data-act="addPlayer">${t('add')}</button></div>`;
  else if (app.data.players.length < 6)
    add = `<div class="stack"><button class="btn ton wide" data-act="addForm">${ic('plus')}${t('addPlayer')}</button></div>`;
  else add = `<p class="note">${t('fullP')}</p>`;
  openSheet(`<h2>${t('players')}</h2><div class="plist">${rows}</div>${add}`);
}

/** Oben, was Kinder brauchen. Drucken, Sichern und Löschen liegen zugeklappt darunter. */
export function settingsSheet() {
  const d = app.data,
    open = document.querySelector('#sheet details[open]') ? ' open' : '';
  openSheet(`<h2>${t('settings')}</h2>
    ${segment(
      t('language'),
      LANGS.map(l => [d.lang === l, 'lang', `data-l="${l}"`, l.toUpperCase()]),
    )}
    ${segment(
      t('theme'),
      ['auto', 'light', 'dark'].map(m => [d.theme === m, 'theme', `data-m="${m}"`, t(m)]),
    )}
    ${segment(
      t('textSize'),
      [0, 1, 2].map(v => [
        (d.fs | 0) === v,
        'fsz',
        `data-v="${v}" aria-label="${esc(t('textSize'))} ${v + 1}" style="font-size:${14 + v * 3}px"`,
        'A',
      ]),
    )}
    ${onOff(t('sound'), d.sound, 'sound')}
    ${onOff(t('motion'), d.motion, 'motion')}
    ${onOff(t('haptic'), d.haptic, 'haptic')}
    <details class="adults"${open}><summary><span>${t('adults')}<small>${t('adultsP')}</small></span>${ic('back')}</summary>
      ${segment(
        t('lidSet'),
        ['arch', 'flat'].map(l => [d.lid === l, 'lid', `data-l="${l}"`, t(`${l}S`)]),
      )}
      ${segment(
        t('drawerSet'),
        [1, 0].map(v => [d.drawer === !!v, 'drawerSet', `data-v="${v}"`, t(v ? 'with' : 'without')]),
      )}
      <div class="safe"><b>${t('safeH')}</b><p>${t('safeP')}</p><b>${t('treatH')}</b><p>${t('treatP')}</p></div>
      <div class="stack"><button class="btn ton wide" data-act="printSheet">${ic('print')}${t('printG')}</button>
        ${MW_URL ? `<a class="btn ton wide" href="${esc(MW_URL)}" target="_blank" rel="noopener">${t('mwH')}</a>` : ''}
        <button class="btn ton wide" data-act="backup">${t('backup')}</button><button class="btn ton wide" data-act="restore">${t('restore')}</button><span class="note">${t('backupP')}</span></div>
      <div class="stack"><button class="btn bad wide" data-act="askReset">${esc(t('reset', { name: player().name }))}</button><button class="btn bad wide" data-act="askRemove" data-id="${player().id}">${esc(t('removePlayer', { name: player().name }))}</button><button class="btn bad wide" data-act="askWipe">${t('wipe')}</button><button class="btn bad wide" data-act="askFactory">${t('factory')}</button></div>
    </details>
    <p class="note ver">${esc(NAME[app.data.lang])}, ${t('version', { v: APP_VERSION })}</p>`);
}
