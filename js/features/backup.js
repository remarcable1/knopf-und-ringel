import { NAME } from '../config.js';
import { app } from '../core/state.js';
import { t } from '../i18n/index.js';
import { esc } from '../lib/text.js';
import { avatar, ic } from '../ui/icons.js';
import { openSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';

export const solvedN = p => Object.keys(p.done || {}).length;

/** Spielname als Teil eines Dateinamens. */
export const fileName = () => NAME[app.data.lang].replace(/[^\wäöüÄÖÜßéèñóí]+/g, '-');

export function backupData() {
  const ps = app.data.players.filter(p => app.backup && app.backup.sel[p.id]);
  if (!ps.length) {
    toast(t('bkNone'));
    return null;
  }
  const st = app.backup.set
    ? {
        lang: app.data.lang,
        theme: app.data.theme,
        sound: app.data.sound,
        haptic: app.data.haptic,
        colors: app.data.colors,
        fs: app.data.fs,
      }
    : null;
  const d = new Date(),
    ds = d.toISOString().slice(0, 10),
    nm =
      ps.length === 1
        ? ps[0].name.replace(/[^\wäöüÄÖÜß-]+/g, '_')
        : ps.length === app.data.players.length
          ? t('bkAllF')
          : ps.length + '_' + t('bkPlF');
  return {
    name: `${fileName()}_${nm}_${ds}.json`,
    txt: JSON.stringify({ app: 'schatztruhe', v: 1, saved: d.toISOString(), players: ps, settings: st }),
  };
}

export function backupSheet() {
  const n = app.data.players.filter(p => app.backup.sel[p.id]).length,
    chk = on => `<span class="ck${on ? ' on' : ''}">${on ? ic('check') : ''}</span>`;
  openSheet(`<h2>${t('backup')}</h2><p class="note" style="margin-top:6px">${t('bkWho')}</p><div class="plist" style="margin-top:10px">${app.data.players.map(p => `<button class="prow pk${app.backup.sel[p.id] ? ' on' : ''}" data-act="bkTog" data-id="${p.id}" aria-pressed="${!!app.backup.sel[p.id]}">${avatar(p)}<span>${esc(p.name)}<small>${t('solvedOf', { a: solvedN(p), b: 105 })}</small></span>${chk(app.backup.sel[p.id])}</button>`).join('')}
 <button class="prow pk${app.backup.set ? ' on' : ''}" data-act="bkSet" aria-pressed="${app.backup.set}"><span class="gearic">${ic('palette')}</span><span>${t('bkSet')}<small>${t('bkSetP')}</small></span>${chk(app.backup.set)}</button></div>
 <div class="stack" style="margin-top:14px">${n ? '' : `<p class="note" style="color:var(--bad)">${t('bkNone')}</p>`}<button class="btn pri wide" data-act="bkSave"${n ? '' : ' disabled'}>${t('bkSave')}</button>${navigator.share ? `<button class="btn ton wide" data-act="bkShare"${n ? '' : ' disabled'}>${t('bkShare')}</button>` : ''}<button class="btn txt wide" data-act="bkCopy"${n ? '' : ' disabled'}>${t('bkCopy')}</button></div>`);
}

export function importText(txt) {
  let o = null;
  try {
    o = JSON.parse(String(txt || '').trim());
  } catch (_) {}
  let players = null,
    settings = null,
    saved = o && o.saved;
  if (o && o.app === 'schatztruhe' && Array.isArray(o.players)) {
    players = o.players;
    settings = o.settings || null;
  }
  players = (players || [])
    .filter(p => p && p.id && typeof p.name === 'string')
    .map(p => Object.assign({ av: 0, done: {}, task: {} }, p));
  if (!players.length) {
    toast(t('restoreBad'));
    return;
  }
  const rows = players.map(p => {
    const m =
      app.data.players.find(x => x.id === p.id) ||
      app.data.players.find(x => x.name.trim().toLowerCase() === p.name.trim().toLowerCase());
    return { p, match: m || null, take: true, asNew: false };
  });
  app.restore = { rows, settings, saved, set: !app.data.players.length && !!settings, del: {} };
  restoreSheet();
}

export function restoreSheet() {
  const R2 = app.restore,
    ds = R2.saved
      ? new Date(R2.saved).toLocaleDateString(app.data.lang, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '',
    chk = on => `<span class="ck${on ? ' on' : ''}">${on ? ic('check') : ''}</span>`;
  const added = R2.rows.filter(r => r.take && (!r.match || r.asNew)).length,
    keep = R2.rows.filter(r => r.take && r.match && !r.asNew).map(r => r.match.id),
    dels = app.data.players.filter(p => R2.del[p.id] && !keep.includes(p.id)).length,
    over = app.data.players.length - dels + added - 6,
    full = over > 0;
  const cand = app.data.players.filter(p => !keep.includes(p.id));
  let h = `<h2>${t('restore')}</h2>${ds ? `<p class="note" style="margin-top:6px">${t('rsFrom', { d: ds })}</p>` : ''}<div class="plist" style="margin-top:10px">`;
  R2.rows.forEach((r, i) => {
    const a = r.match ? solvedN(r.match) : 0,
      b = solvedN(r.p),
      older = r.match && !r.asNew && b < a;
    h += `<div class="rsrow${r.take ? ' on' : ''}"><button class="prow pk${r.take ? ' on' : ''}" data-act="rsTog" data-i="${i}" aria-pressed="${r.take}">${avatar(r.p)}<span>${esc(r.p.name)}<small>${r.match ? t('rsSame', { a, b }) : t('rsNew', { b })}</small></span>${chk(r.take)}</button>
  ${r.match && r.take ? `<div class="seg rsseg"><button class="${r.asNew ? '' : 'on'}" data-act="rsMode" data-i="${i}" data-v="rep">${t('rsReplace')}</button><button class="${r.asNew ? 'on' : ''}" data-act="rsMode" data-i="${i}" data-v="new">${t('rsAsNew')}</button></div>` : ''}
  ${older && r.take ? `<p class="note" style="color:var(--bad);margin:6px 4px 0">${t('rsOlder')}</p>` : ''}</div>`;
  });
  if (R2.settings)
    h += `<button class="prow pk${R2.set ? ' on' : ''}" data-act="rsSet" aria-pressed="${R2.set}"><span class="gearic">${ic('palette')}</span><span>${t('rsSet')}<small>${t('bkSetP')}</small></span>${chk(R2.set)}</button>`;
  const any = R2.rows.some(r => r.take) || (R2.set && R2.settings);
  h += `</div>${app.data.players.length + added > 6 && cand.length ? `<h3 style="margin-top:18px;font-size:17px">${t('rsFullH')}</h3><p class="note" style="margin-top:4px;${full ? 'color:var(--bad)' : ''}">${full ? t(over === 1 ? 'rsFull1' : 'rsFullN', { n: over }) : t('rsFullOk')}</p><div class="plist">${cand.map(p => `<button class="prow pk del${R2.del[p.id] ? ' on' : ''}" data-act="rsDel" data-id="${p.id}" aria-pressed="${!!R2.del[p.id]}">${avatar(p)}<span>${esc(p.name)}<small>${R2.del[p.id] ? t('rsDelOn') : t('solvedOf', { a: solvedN(p), b: 105 })}</small></span>${chk(R2.del[p.id])}</button>`).join('')}</div>` : ''}<div class="cta"><button class="btn ton" data-act="closeSheet">${t('cancel')}</button><button class="btn pri" style="flex:1" data-act="restoreYes"${any && !full ? '' : ' disabled'}>${t('rsGo')}</button></div>`;
  openSheet(h);
}
