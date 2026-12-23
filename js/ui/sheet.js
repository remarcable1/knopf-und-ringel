import { stopCam } from '../features/colors.js';
import { t } from '../i18n/index.js';
import { stopSpeaking } from '../lib/speech.js';
import { esc } from '../lib/text.js';

/* Finger messen in Bildschirmpunkten, das Fenster rechnet in vergrößerten */
const uiz = () => parseFloat(document.documentElement.style.getPropertyValue('--uiz')) || 1;

export let sheetTimer = null;

export const sheetOpen = () => document.getElementById('sheet').classList.contains('open');

export function openSheet(html) {
  const el = document.getElementById('sheet');
  clearTimeout(sheetTimer);
  stopCam();
  stopSpeaking();
  const was = el.classList.contains('open');
  el.innerHTML = `<div class="scrim" data-act="closeSheet"></div><div class="sc" role="dialog" aria-modal="true"><div class="grabz" id="grabz"><div class="grab"></div></div>${html}</div>`;
  const sc = el.querySelector('.sc');
  if (was) {
    sc.style.transition = 'none';
    el.querySelector('.scrim').style.transition = 'none';
    requestAnimationFrame(() => {
      sc.style.transition = '';
    });
  }
  bindDrag(sc, document.getElementById('grabz'));
  /* nur öffnen, wenn das Fenster inzwischen nicht schon wieder geschlossen wurde */
  requestAnimationFrame(() => {
    if (sc.isConnected && !sc.dataset.closed) el.classList.add('open');
  });
}

export function bindDrag(sc, g) {
  let y0 = null,
    dy = 0,
    t0 = 0,
    pb0 = 0;
  /* nach oben über das Ende hinaus: das Fenster dehnt sich leicht und bleibt unten am Rand */
  const stretch = d => {
      sc.style.paddingBottom = pb0 + 48 * (1 - Math.exp(-d / 160)) + 'px';
    },
    relax = () => {
      sc.style.transition =
        'padding-bottom .32s cubic-bezier(.2,.8,.2,1),transform .38s cubic-bezier(.2,.8,.2,1)';
      sc.style.paddingBottom = '';
      setTimeout(() => {
        if (y0 == null) sc.style.transition = '';
      }, 340);
    };
  g.addEventListener('pointerdown', e => {
    y0 = e.clientY;
    dy = 0;
    t0 = Date.now();
    pb0 = parseFloat(getComputedStyle(sc).paddingBottom) || 0;
    try {
      g.setPointerCapture(e.pointerId);
    } catch (_) {}
    sc.style.transition = 'none';
  });
  g.addEventListener('pointermove', e => {
    if (y0 == null) return;
    dy = (e.clientY - y0) / uiz();
    if (dy > 0) {
      sc.style.transform = 'translateY(' + dy + 'px)';
      sc.style.paddingBottom = '';
    } else {
      sc.style.transform = 'translateY(0)';
      stretch(-dy);
    }
  });
  const end = () => {
    if (y0 == null) return;
    y0 = null;
    const v = dy / Math.max(1, Date.now() - t0);
    sc.style.transition = '';
    sc.style.transform = '';
    if (sc.style.paddingBottom) relax();
    if (dy > 90 || (dy > 30 && v > 0.5)) {
      if (sc.classList.contains('full') && dy < 260) sc.classList.remove('full');
      else closeSheet();
    } else if (dy < -28 && (sc.scrollHeight > sc.clientHeight + 2 || sc.classList.contains('full')))
      sc.classList.add('full');
  };
  g.addEventListener('pointerup', end);
  g.addEventListener('pointercancel', end);
  /* auch am Inhalt ziehen: oben angekommen fährt das Fenster mit dem Finger zu, nach oben klappt es erst auf und scrollt dann */
  let ty = null,
    tx = 0,
    mode = null,
    h0 = 0,
    fullH = 0,
    d = 0,
    tt = 0;
  sc.addEventListener(
    'touchstart',
    e => {
      if (e.touches.length !== 1 || e.target.closest('input,.pview,#grabz')) {
        ty = null;
        return;
      }
      ty = e.touches[0].clientY;
      tx = e.touches[0].clientX;
      mode = null;
      d = 0;
      tt = Date.now();
    },
    { passive: true },
  );
  sc.addEventListener(
    'touchmove',
    e => {
      if (ty == null || e.touches.length !== 1) return;
      const y = e.touches[0].clientY,
        dy = y - ty,
        dx = e.touches[0].clientX - tx;
      if (!mode) {
        if (Math.abs(dy) < 7) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          mode = 'x';
          return;
        }
        if (dy > 0 && sc.scrollTop <= 0) mode = 'down';
        else if (dy < 0 && !sc.classList.contains('full') && sc.scrollHeight > sc.clientHeight + 2) {
          mode = 'up';
          h0 = sc.offsetHeight;
          fullH = window.innerHeight / uiz() - 36;
        } else if (dy < 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) {
          mode = 'rub';
          pb0 = parseFloat(getComputedStyle(sc).paddingBottom) || 0;
        } else mode = 'scroll';
        if (mode === 'down' || mode === 'up' || mode === 'rub') {
          sc.style.transition = 'none';
          ty = y;
          return;
        }
      }
      if (mode === 'down') {
        if (e.cancelable) e.preventDefault();
        d = Math.max(0, y - ty) / uiz();
        sc.style.transform = 'translateY(' + d + 'px)';
      } else if (mode === 'rub') {
        if (e.cancelable) e.preventDefault();
        stretch(Math.max(0, ty - y));
      } else if (mode === 'up') {
        if (e.cancelable) e.preventDefault();
        d = Math.max(0, ty - y) / uiz();
        const h = h0 + d;
        if (h < fullH) {
          sc.style.minHeight = sc.style.maxHeight = h + 'px';
          sc.scrollTop = 0;
        } else {
          sc.style.minHeight = sc.style.maxHeight = fullH + 'px';
          sc.scrollTop = h - fullH;
        }
      }
    },
    { passive: false },
  );
  const tend = () => {
    if (ty == null) return;
    ty = null;
    const v = d / Math.max(1, Date.now() - tt);
    if (mode === 'down') {
      sc.style.transition = '';
      sc.style.transform = '';
      if (d > 110 || (d > 36 && v > 0.55)) {
        if (sc.classList.contains('full') && d < 260) sc.classList.remove('full');
        else closeSheet();
      }
    } else if (mode === 'up') {
      const st = sc.scrollTop;
      if (d > 46) {
        sc.classList.add('full');
        sc.style.transition = '';
        sc.style.minHeight = sc.style.maxHeight = '';
        if (st) sc.scrollTop = st;
      } else {
        sc.style.transition = '';
        sc.style.minHeight = sc.style.maxHeight = '';
      }
    } else if (mode === 'rub') relax();
    mode = null;
    d = 0;
  };
  sc.addEventListener('touchend', tend);
  sc.addEventListener('touchcancel', tend);
}

export function closeSheet(now) {
  stopSpeaking();
  const el = document.getElementById('sheet');
  stopCam();
  if (!el.classList.contains('open') && !el.innerHTML) return;
  el.classList.remove('open');
  const sc = el.querySelector('.sc');
  if (sc) sc.dataset.closed = '1';
  clearTimeout(sheetTimer);
  if (now) el.innerHTML = '';
  else
    sheetTimer = setTimeout(() => {
      el.innerHTML = '';
    }, 400);
}

export function confirmSheet(text, act, data, yes, back = 'settings') {
  const k = text.search(/[?¿]\s|\?$/),
    q = k > 0 ? text.slice(0, k + 1) : text,
    rest = k > 0 ? text.slice(k + 1).trim() : '';
  openSheet(
    `<h2>${esc(q)}</h2>${rest ? `<p class="note">${esc(rest)}</p>` : ''}<div class="cta"><button class="btn ton" data-act="${back}">${t('cancel')}</button><button class="btn bad" data-act="${act}" data-id="${data || ''}">${yes || t('yes')}</button></div>`,
  );
}
