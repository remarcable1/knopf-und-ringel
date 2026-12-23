import { APP_VERSION, KEY } from '../config.js';

export const UPDATED = `${KEY}-neu`;

const START = Date.now();

/**
 * Meldet den Service Worker an. Er speichert die ganze App auf dem Gerät und holt neue Versionen.
 * Ist eine neue Version fertig geladen, startet die App neu: kurz nach dem Öffnen sofort,
 * sonst erst, wenn sie im Hintergrund ist. So wird kein Kind mitten in einer Aufgabe unterbrochen.
 */
export function startOffline() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  let waiting = false;
  const restart = () => {
    try {
      localStorage.setItem(UPDATED, '1');
    } catch (e) {}
    location.reload();
  };
  navigator.serviceWorker.addEventListener('message', e => {
    const v = e.data && e.data.activated;
    if (!v || v === APP_VERSION) return;
    if (Date.now() - START < 12000) restart();
    else waiting = true;
  });
  document.addEventListener('visibilitychange', () => {
    if (waiting && document.hidden) restart();
  });
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
