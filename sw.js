/* Service Worker: speichert die komplette App auf dem Gerät, damit sie ohne Internet läuft.
   VERSION und FILES schreibt "npm run release" (tools/release.mjs). Nicht von Hand ändern. */
const VERSION = '1.5.2';
const FILES = [
  './',
  './assets/fonts/fredoka-latin-wght-normal.woff2',
  './assets/fonts/lexend-latin-wght-normal.woff2',
  './assets/img/chest-closed.webp',
  './assets/img/chest-drawer.webp',
  './assets/img/chest-half.webp',
  './assets/img/chest-jam.webp',
  './assets/img/chest-open.webp',
  './assets/img/flat-closed.webp',
  './assets/img/flat-drawer.webp',
  './assets/img/flat-half.webp',
  './assets/img/flat-jam.webp',
  './assets/img/flat-open.webp',
  './assets/img/front-flat-drawer.webp',
  './assets/img/front-flat.webp',
  './assets/img/front.webp',
  './assets/img/inside.webp',
  './assets/img/lidfront-flat.webp',
  './assets/img/lidfront.webp',
  './assets/img/parchment.webp',
  './assets/img/roof-flat.webp',
  './assets/img/roof.webp',
  './css/base.css',
  './css/book.css',
  './css/chest.css',
  './css/components.css',
  './css/land.css',
  './css/map.css',
  './css/print.css',
  './css/task.css',
  './css/views.css',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './index.html',
  './js/actions/backup.js',
  './js/actions/colors.js',
  './js/actions/navigation.js',
  './js/actions/players.js',
  './js/actions/print.js',
  './js/actions/registry.js',
  './js/actions/settings.js',
  './js/actions/share.js',
  './js/actions/task.js',
  './js/art/cardback.js',
  './js/art/figures.js',
  './js/art/logo.js',
  './js/art/scenes.js',
  './js/chest/bar.js',
  './js/chest/chest.js',
  './js/chest/pictures.js',
  './js/config.js',
  './js/core/offline.js',
  './js/core/progress.js',
  './js/core/router.js',
  './js/core/shared-link.js',
  './js/core/state.js',
  './js/core/task-data.js',
  './js/core/tasks.js',
  './js/core/win.js',
  './js/features/backup.js',
  './js/features/colors.js',
  './js/features/share.js',
  './js/i18n/de.js',
  './js/i18n/en.js',
  './js/i18n/es.js',
  './js/i18n/fr.js',
  './js/i18n/index.js',
  './js/lib/color.js',
  './js/lib/dom.js',
  './js/lib/feedback.js',
  './js/lib/speech.js',
  './js/lib/text.js',
  './js/main.js',
  './js/print/book.js',
  './js/print/cards.js',
  './js/print/output.js',
  './js/print/parts.js',
  './js/print/qr.js',
  './js/print/texts.js',
  './js/ui/chrome.js',
  './js/ui/crew.js',
  './js/ui/icons.js',
  './js/ui/sheet.js',
  './js/ui/theme.js',
  './js/ui/toast.js',
  './js/views/bars.js',
  './js/views/duo.js',
  './js/views/home.js',
  './js/views/island-done.js',
  './js/views/island.js',
  './js/views/map.js',
  './js/views/rules.js',
  './js/views/secret.js',
  './js/views/settings.js',
  './js/views/task-sheets.js',
  './js/views/task.js',
  './js/views/welcome.js',
  './manifest.webmanifest',
];

/* Der Anfang des Namens bleibt gleich. So räumt jede Version ihre Vorgänger auf. */
const PREFIX = 'schatztruhe-';
const CACHE = `${PREFIX}v${VERSION}`;

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)));
      await self.clients.claim();
      for (const client of await self.clients.matchAll()) client.postMessage({ activated: VERSION });
    })(),
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  /* Alle Dateien einer Version gehören zusammen, deshalb immer zuerst aus dem Speicher */
  const key = request.mode === 'navigate' ? './index.html' : request;
  event.respondWith(
    caches
      .open(CACHE)
      .then(cache => cache.match(key, { ignoreSearch: request.mode === 'navigate' }))
      .then(hit => hit || fetch(request)),
  );
});
