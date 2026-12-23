import { introDone, isOpen, nextAfter } from '../core/progress.js';
import { go } from '../core/router.js';
import { app } from '../core/state.js';
import { TASKS } from '../core/tasks.js';
import { t } from '../i18n/index.js';
import { sfx } from '../lib/feedback.js';
import { closeSheet } from '../ui/sheet.js';
import { toast } from '../ui/toast.js';
import { speak } from '../lib/speech.js';
import { ACTIONS } from './registry.js';

Object.assign(ACTIONS, {
  say(d, el) {
    const box = el.closest('.sc,.dock,.rule,.wcard,.hero,.phead,.ihead');
    const text = [...box.querySelectorAll('[data-say]')].map(e => e.textContent.trim()).join('. ');
    if (!speak(text)) toast(t('sayNo'));
  },

  tab(d) {
    if (d.v !== app.route.view) sfx.tap();
    go(d.v);
  },

  island(d) {
    sfx.tap();
    go('island', { lv: +d.l });
  },

  open(d) {
    const x = TASKS[+d.i];
    if (!isOpen(x)) {
      toast(t(!introDone() && x.lv > 0 ? 'lvLocked' : 'lockedTask'));
      sfx.no();
      return;
    }
    sfx.tap();
    go('task', { i: x.n - 1 }, app.route.view === 'task');
  },

  overview() {
    const x = TASKS[app.route.i];
    if (app.route.from === 'island' && history.length > 1) {
      history.back();
      return;
    }
    go('island', { lv: x.lv }, true);
  },

  up() {
    if (app.route.from === 'home' && history.length > 1) {
      history.back();
      return;
    }
    go('home', null, true);
  },

  next() {
    const x = nextAfter(TASKS[app.route.i]);
    if (x) go('task', { i: x.n - 1 }, true);
    else go('home', null, true);
  },

  toIsland(d) {
    sfx.tap();
    go('island', { lv: +d.l }, true);
  },

  toMap() {
    sfx.tap();
    go('home', null, true);
  },

  closeSheet() {
    closeSheet();
  },
});
