import { ACTIONS } from './actions/registry.js';
import './actions/navigation.js';
import './actions/task.js';
import './actions/share.js';
import './actions/colors.js';
import './actions/print.js';
import './actions/backup.js';
import './actions/players.js';
import './actions/settings.js';
import { render } from './core/router.js';
import { app } from './core/state.js';
import { startOffline, UPDATED } from './core/offline.js';
import { TASKS } from './core/tasks.js';
import { openShared } from './core/shared-link.js';
import { t } from './i18n/index.js';
import { closeSheet, sheetOpen } from './ui/sheet.js';
import { applyTheme, setUiz } from './ui/theme.js';
import { toast } from './ui/toast.js';

document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-act]');
  if (!el) return;
  /* Beim Wechsel zwischen zwei Ansichten ist die alte noch kurz zu sehen. Tippen darauf zählt nicht. */
  if (app.drawn !== app.route) return;
  if (el.closest('#sheet') && !sheetOpen()) return;
  const f = ACTIONS[el.dataset.act];
  if (f) {
    e.preventDefault();
    /* Kopie, denn beim Neuzeichnen kann dasselbe Element neue Angaben bekommen */
    f({ ...el.dataset }, el, e);
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[data-act]')) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  if (e.key === 'Enter' && e.target.id === 'nm') ACTIONS.wStep({ s: 3 });
  if (e.key === 'Enter' && e.target.id === 'nm2') ACTIONS.addPlayer();
});

if (window.matchMedia)
  try {
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => {
      applyTheme();
      render(false);
    });
  } catch (e) {}

/* kein Aktualisieren durch Herunterziehen */
{
  let py = 0;
  const top = e => {
    for (let n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentNode) {
      if (n.scrollTop > 0) return false;
    }
    return (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
  };
  document.addEventListener(
    'touchstart',
    e => {
      py = e.touches.length === 1 ? e.touches[0].clientY : 0;
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    e => {
      if (!py || e.touches.length !== 1 || !e.cancelable) return;
      if (e.target.tagName === 'INPUT') return;
      if (e.touches[0].clientY - py > 6 && top(e)) e.preventDefault();
    },
    { passive: false },
  );
}

/* Seiten-Zoom sperren – auch in Browsern, die user-scalable=no ignorieren (z. B. Samsung Internet).
   Zwei Finger auf der Seite: Browser-Geste verhindern.  */
{
  const nz = e => {
    if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
  };
  document.addEventListener('touchstart', nz, { passive: false, capture: true });
  document.addEventListener('touchmove', nz, { passive: false, capture: true });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(n =>
    document.addEventListener(n, e => e.preventDefault(), { passive: false }),
  );
  document.addEventListener(
    'dblclick',
    e => {
      if (!e.target.closest('input,textarea')) e.preventDefault();
    },
    { passive: false },
  );
}

/* Deckel in der schrägen Ansicht bewegen */
document.addEventListener('input', e => {
  if (e.target.id !== 'lidangle') return;
  app.ui.angle = +e.target.value;
  document.querySelector('#chest .fold').style.setProperty('--a', app.ui.angle);
});

applyTheme();

/* Schriftgröße und Fensterhöhe anpassen, zum Beispiel beim Drehen des Geräts */
window.addEventListener('resize', setUiz);

try {
  history.replaceState({ view: 'home' }, '');
} catch (e) {}

{
  const m = /^#a(\d{1,3})$/.exec(location.hash || '');
  if (m && +m[1] >= 1 && +m[1] <= TASKS.length) app.sharedTask = +m[1];
  if (location.hash)
    try {
      history.replaceState({ view: 'home' }, '', location.pathname + location.search);
    } catch (e) {}
}

window.addEventListener('hashchange', () => {
  const m = /^#a(\d{1,3})$/.exec(location.hash || '');
  if (m && +m[1] >= 1 && +m[1] <= TASKS.length) {
    app.sharedTask = +m[1];
    try {
      history.replaceState(history.state, '', location.pathname + location.search);
    } catch (e) {}
    closeSheet(true);
    openShared();
  }
});

if (!openShared()) render(true);

try {
  if (localStorage.getItem(UPDATED)) {
    localStorage.removeItem(UPDATED);
    setTimeout(() => toast(t('updated')), 900);
  }
} catch (e) {}

startOffline();
