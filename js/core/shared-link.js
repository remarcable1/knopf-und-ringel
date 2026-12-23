import { render } from './router.js';
import { app } from './state.js';
import { t } from '../i18n/index.js';
import { toast } from '../ui/toast.js';

/** Adresse einer Aufgabe. Dieselbe Form steht als QR-Code auf den gedruckten Karten. */
export const shareURL = x => location.origin + location.pathname + '#a' + x.n;

/** Adresse der App für gedruckte QR-Codes. Leer, solange die App nicht im Internet steht. */
export const publicURL = () =>
  location.protocol === 'https:' && !/(^|\.)claude/.test(location.hostname)
    ? location.origin + location.pathname
    : '';

export function openShared() {
  if (!app.sharedTask || !app.data.players.length) return false;
  const n = app.sharedTask;
  app.sharedTask = 0;
  app.route = { view: 'task', i: n - 1, from: 'home' };
  try {
    history.pushState({ view: 'task', i: n - 1, from: 'home' }, '');
  } catch (e) {}
  render(true);
  setTimeout(() => toast(t('shared', { n })), 500);
  return true;
}
