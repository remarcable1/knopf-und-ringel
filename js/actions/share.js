import { NAME } from '../config.js';
import { app } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { shareURL } from '../core/shared-link.js';
import { t } from '../i18n/index.js';
import { fileName } from '../features/backup.js';
import { sfx } from '../lib/feedback.js';
import { toast } from '../ui/toast.js';
import { ACTIONS } from './registry.js';

Object.assign(ACTIONS, {
  /* Teilen-Bild und QR-Code werden erst geladen, wenn sie gebraucht werden */
  async share() {
    const x = TASKS[app.route.i];
    sfx.tap();
    const { shareSheet } = await import('../features/share.js');
    if (app.route.view === 'task') shareSheet(x);
  },

  shareGo() {
    const x = TASKS[app.route.i],
      u = shareURL(x),
      txt = t('shareText', { n: x.n, lv: t('lv')[x.lv] });
    const f =
      app.shareImage && app.shareImage.n === x.n
        ? new File([app.shareImage.blob], `${fileName()}-${x.n}` + '.png', { type: 'image/png' })
        : null;
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f], title: NAME[app.data.lang], text: txt + '\n' + u }).catch(() => {});
      return;
    }
    if (navigator.share) {
      navigator.share({ title: NAME[app.data.lang], text: txt, url: u }).catch(() => {});
      return;
    }
    ACTIONS.copyLink();
  },

  copyLink() {
    const x = TASKS[app.route.i],
      u = shareURL(x),
      txt = t('shareText', { n: x.n, lv: t('lv')[x.lv] });
    try {
      navigator.clipboard.writeText(txt + ' ' + u).then(
        () => toast(t('copied')),
        () => toast(u),
      );
    } catch (e) {
      toast(u);
    }
  },

  saveImg() {
    const x = TASKS[app.route.i];
    if (!app.shareImage || app.shareImage.n !== x.n) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(app.shareImage.blob);
    a.download = `${fileName()}-${x.n}` + '.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1500);
  },
});
