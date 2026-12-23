import { NAME } from '../config.js';
import { go } from '../core/router.js';
import { app, normalize, save } from '../core/state.js';
import { backupData, backupSheet, importText, restoreSheet } from '../features/backup.js';
import { t } from '../i18n/index.js';
import { sfx } from '../lib/feedback.js';
import { closeSheet, openSheet } from '../ui/sheet.js';
import { applyTheme } from '../ui/theme.js';
import { toast } from '../ui/toast.js';
import { ACTIONS } from './registry.js';

Object.assign(ACTIONS, {
  backup() {
    app.backup = { sel: Object.fromEntries(app.data.players.map(p => [p.id, true])), set: true };
    backupSheet();
  },

  bkTog(d) {
    app.backup.sel[d.id] = !app.backup.sel[d.id];
    sfx.tap();
    backupSheet();
  },

  bkSet() {
    app.backup.set = !app.backup.set;
    sfx.tap();
    backupSheet();
  },

  bkSave() {
    const b = backupData();
    if (!b) return;
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([b.txt], { type: 'application/json' }));
      a.download = b.name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 2000);
      closeSheet();
      toast(t('backupDone'));
    } catch (e) {
      toast(t('bkFail'));
    }
  },

  bkShare() {
    const b = backupData();
    if (!b) return;
    let f = null;
    try {
      f = new File([b.txt], b.name.replace(/\.json$/, '.txt'), { type: 'text/plain' });
    } catch (e) {}
    const go2 = o =>
      navigator
        .share(o)
        .then(() => {
          closeSheet();
          toast(t('backupDone'));
        })
        .catch(e => {
          if (!e || e.name !== 'AbortError') toast(t('bkFail'));
        });
    if (f && navigator.canShare && navigator.canShare({ files: [f] }))
      go2({ files: [f], title: NAME[app.data.lang] });
    else if (navigator.share) go2({ title: NAME[app.data.lang], text: b.txt });
    else toast(t('bkFail'));
  },

  bkCopy() {
    const b = backupData();
    if (!b) return;
    const ok = () => {
      closeSheet();
      toast(t('bkCopied'));
    };
    const old = () => {
      const ta = document.createElement('textarea');
      ta.value = b.txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let r = false;
      try {
        r = document.execCommand('copy');
      } catch (e) {}
      ta.remove();
      r ? ok() : toast(t('bkFail'));
    };
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(b.txt).then(ok, old);
    else old();
  },

  restore() {
    openSheet(
      `<h2>${t('restore')}</h2><p class="note" style="margin-top:6px">${t('rsP')}</p><div class="stack" style="margin-top:14px"><button class="btn pri wide" data-act="rsFile">${t('rsFile')}</button><button class="btn ton wide" data-act="rsPaste">${t('rsPaste')}</button></div>`,
    );
  },

  rsFile() {
    let i = document.getElementById('impf');
    if (!i) {
      i = document.createElement('input');
      i.type = 'file';
      i.id = 'impf';
      i.style.cssText = 'position:fixed;left:-9999px;opacity:0';
      document.body.appendChild(i);
    }
    i.accept = '.json,.txt,application/json,text/plain';
    i.value = '';
    i.click();
  },

  rsPaste() {
    openSheet(
      `<h2>${t('rsPaste')}</h2><p class="note" style="margin-top:6px">${t('rsPasteP')}</p><div class="field" style="margin-top:12px"><textarea id="rstxt" rows="5" style="width:100%;font:13px/1.35 ui-monospace,monospace;border-radius:14px;padding:10px;border:2px solid var(--line);background:var(--card2);color:var(--ink)"></textarea></div><div class="stack"><button class="btn pri wide" data-act="rsPasteGo">${t('rsCheck')}</button></div>`,
    );
    if (navigator.clipboard && navigator.clipboard.readText)
      navigator.clipboard
        .readText()
        .then(x => {
          const el = document.getElementById('rstxt');
          if (el && !el.value && /schatztruhe/.test(x || '')) el.value = x;
        })
        .catch(() => {});
  },

  rsPasteGo() {
    const el = document.getElementById('rstxt');
    importText(el ? el.value : '');
  },

  rsTog(d) {
    const r = app.restore && app.restore.rows[+d.i];
    if (!r) return;
    r.take = !r.take;
    sfx.tap();
    restoreSheet();
  },

  rsMode(d) {
    const r = app.restore && app.restore.rows[+d.i];
    if (!r) return;
    r.asNew = d.v === 'new';
    sfx.tap();
    restoreSheet();
  },

  rsDel(d) {
    if (!app.restore) return;
    app.restore.del[d.id] = !app.restore.del[d.id];
    sfx.tap();
    restoreSheet();
  },

  rsSet() {
    if (!app.restore) return;
    app.restore.set = !app.restore.set;
    sfx.tap();
    restoreSheet();
  },

  restoreYes() {
    if (!app.restore) return;
    const R2 = app.restore;
    let add = 0;
    const keep = R2.rows.filter(r => r.take && r.match && !r.asNew).map(r => r.match.id),
      need = app.data.players.length + R2.rows.filter(r => r.take && (!r.match || r.asNew)).length > 6;
    if (need) app.data.players = app.data.players.filter(p => !(R2.del[p.id] && !keep.includes(p.id)));
    R2.rows.forEach(r => {
      if (!r.take) return;
      const q = JSON.parse(JSON.stringify(r.p));
      if (r.match && !r.asNew) {
        const k = app.data.players.findIndex(x => x.id === r.match.id);
        q.id = r.match.id;
        if (k >= 0) app.data.players[k] = q;
      } else {
        if (app.data.players.length >= 6) return;
        if (app.data.players.some(x => x.id === q.id))
          q.id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4);
        if (r.match && r.asNew) q.name = (q.name + ' ²').slice(0, 14);
        app.data.players.push(q);
        add++;
      }
    });
    if (R2.set && R2.settings) {
      const st = R2.settings;
      ['lang', 'theme', 'sound', 'haptic', 'colors', 'fs'].forEach(k => {
        if (st[k] !== undefined) app.data[k] = st[k];
      });
    }
    const first = R2.rows.find(r => r.take);
    if (first && !app.data.players.some(x => x.id === app.data.active))
      app.data.active = app.data.players[0].id;
    app.restore = null;
    app.data = normalize(app.data);
    save();
    applyTheme();
    closeSheet();
    go('home', null, true);
    toast(t('restored'));
  },
});
