import { PALETTE } from '../config.js';
import { app, save } from '../core/state.js';
import { importText } from './backup.js';
import { t } from '../i18n/index.js';
import { hex2, hexToHsl, hslToHex } from '../lib/color.js';
import { sfx } from '../lib/feedback.js';
import { esc } from '../lib/text.js';
import { ic } from '../ui/icons.js';
import { openSheet } from '../ui/sheet.js';
import { colorOf } from '../ui/theme.js';
import { turnBar } from '../views/bars.js';

export function colorSheet(n) {
  const cur = colorOf(n).toLowerCase();
  openSheet(
    `<h2>${t('colorH', { n })}</h2><div class="swatches">${PALETTE.map(c => `<button class="${cur === c ? 'on' : ''}" style="background:${c}" data-act="setColor" data-n="${n}" data-c="${c}" aria-label="${c}"></button>`).join('')}</div><div class="stack"><button class="btn pri wide" data-act="mix" data-n="${n}">${ic('palette')}${t('adjFine')}</button><button class="btn ton wide" data-act="camera" data-n="${n}">${ic('cam')}${t('camBtn')}</button></div>`,
  );
}

/* ---------- Eigene Farbe mischen: drei bunte Regler, auf Wunsch der Farbcode vom Filament ---------- */

const mixHex = () => {
  const { h, s, l } = app.mix;
  return hslToHex(h, s / 100, l / 100);
};

export function mixSheet(n) {
  app.mix = { n, hex: colorOf(n).toLowerCase() };
  app.sides.s = 0;
  const row = (k, label, max) =>
    `<label class="mixrow"><span>${t(label)}</span><input type="range" id="mix${k}" data-k="${k}" min="0" max="${max}" step="1"></label>`;
  openSheet(
    `<h2>${t('adjFine')}</h2><p>${t('mixP')}</p><div id="mixpv"></div>${row('h', 'adjHu', 359)}${row('s', 'adjS', 100)}${row('l', 'adjL', 100)}<label class="mixrow code"><span>${t('mixCode')}</span><input id="mixcode" maxlength="7" autocomplete="off" autocapitalize="off" spellcheck="false"></label><div class="stack"><button class="btn pri wide" data-act="mixTake">${ic('check')}${t('camTake')}</button></div>`,
  );
  mixFrom(app.mix.hex);
}

/** Stellt die Regler auf eine Farbe ein. */
function mixFrom(hex) {
  const [h, s, l] = hexToHsl(hex);
  Object.assign(app.mix, {
    hex,
    /* Grau hat keinen Farbton, dann bleibt der Regler stehen */
    h: s ? Math.round(h) % 360 : app.mix.h | 0,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  });
  for (const k of ['h', 's', 'l']) document.getElementById(`mix${k}`).value = app.mix[k];
  mixPreview();
}

function mixPreview() {
  const { n, h, s, l, hex } = app.mix,
    keep = app.data.colors[n - 1],
    at = (hh, ss, ll) => hslToHex(hh, ss / 100, ll / 100),
    track = (k, list) =>
      document
        .getElementById(`mix${k}`)
        .style.setProperty('--track', `linear-gradient(90deg, ${list.join(', ')})`);
  app.data.colors[n - 1] = hex;
  document.getElementById('mixpv').innerHTML = turnBar(n, 's');
  app.data.colors[n - 1] = keep;
  track(
    'h',
    [0, 60, 120, 180, 240, 300, 360].map(x => at(x, 100, 50)),
  );
  track('s', [at(h, 0, l), at(h, 100, l)]);
  track('l', [at(h, s, 0), at(h, s, 50), at(h, s, 100)]);
  const code = document.getElementById('mixcode');
  if (document.activeElement !== code) code.value = hex;
}

document.addEventListener('input', e => {
  if (!app.mix || !document.getElementById('mixpv')) return;
  if (e.target.id === 'mixcode') {
    const code = e.target.value.trim().replace(/^#?/, '#').toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(code)) return;
    mixFrom(code);
  } else if (e.target.id.startsWith('mix')) {
    const { k } = e.target.dataset;
    app.mix[k] = +e.target.value;
    /* Bei Schwarz, Weiß und Grau bewegt der Farbton nichts. Dann gleich kräftig und mittelhell, damit man ihn sieht. */
    if (k === 'h') {
      if (app.mix.s < 15) app.mix.s = 80;
      if (app.mix.l < 12 || app.mix.l > 92) app.mix.l = 50;
      for (const o of ['s', 'l']) document.getElementById(`mix${o}`).value = app.mix[o];
    }
    app.mix.hex = mixHex();
    mixPreview();
  }
});

export function setColorFor(n, hex) {
  app.data.colors[+n - 1] = hex;
  save();
}

export function stopCam() {
  if (!app.camera) return;
  try {
    app.camera.stream && app.camera.stream.getTracks().forEach(x => x.stop());
  } catch (e) {}
  clearInterval(app.camera.iv);
  app.camera = null;
}

export function avgColor(src, sx, sy, sz) {
  const c = document.createElement('canvas');
  c.width = c.height = 12;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, sx, sy, sz, sz, 0, 0, 12, 12);
  const d = g.getImageData(0, 0, 12, 12).data;
  let r = 0,
    gr = 0,
    b = 0;
  for (let i = 0; i < d.length; i += 4) {
    r += d[i];
    gr += d[i + 1];
    b += d[i + 2];
  }
  const n = d.length / 4;
  return '#' + hex2(r / n) + hex2(gr / n) + hex2(b / n);
}

export function camShow(hex) {
  if (!app.camera) return;
  app.camera.hex = hex;
  const sw = document.getElementById('camsw');
  if (sw) sw.style.background = hex;
  const b = document.getElementById('camtake');
  if (b) b.disabled = false;
}

export function adjHex() {
  const [h, sa, l] = hexToHsl(app.adjust.base);
  return hslToHex(
    h + app.adjust.h,
    Math.max(0, Math.min(1, sa + app.adjust.s / 100)),
    Math.max(0.03, Math.min(0.97, l + app.adjust.l / 100)),
  );
}

export function adjPreview() {
  const hex = adjHex(),
    n = app.adjust.n,
    keep = app.data.colors[n - 1],
    el = id => document.getElementById(id);
  app.data.colors[n - 1] = hex;
  if (el('adjpv')) el('adjpv').innerHTML = turnBar(n, 's');
  app.data.colors[n - 1] = keep;
  if (el('adja')) el('adja').style.background = app.adjust.base;
  if (el('adjb')) el('adjb').style.background = hex;
}

export function adjSheet(n, hex, photo) {
  app.adjust = { n, base: hex, l: 0, s: 0, h: 0 };
  app.sides.s = 0;
  app.photo = photo ? { src: photo, z: 1, ox: 0, oy: 0, ix: 0.5, iy: 0.5 } : null;
  const row = (id, k, min, max) =>
    `<label class="adjrow"><span>${t(k)}</span><input type="range" id="${id}" min="${min}" max="${max}" value="0" step="1" aria-label="${esc(t(k))}"></label>`;
  const ph = photo
    ? `<div class="pview" id="pview" style="aspect-ratio:${photo.width}/${photo.height};width:min(100%,calc(46vh * ${(photo.width / photo.height).toFixed(4)}))"><canvas id="pvc"></canvas><i class="aim" id="paim"></i><div class="pz"><button class="ib" data-act="zoom" data-d="1" aria-label="${esc(t('zoomIn'))}">${ic('zin')}</button><button class="ib" data-act="zoom" data-d="-1" aria-label="${esc(t('zoomOut'))}">${ic('zout')}</button></div></div><p class="note" style="margin-top:8px">${t('photoP')}</p>`
    : `<p>${t('adjP')}</p>`;
  openSheet(
    `<h2>${t('adjH')}</h2>${ph}<div class="adjsw"><span><i id="adja"></i>${t('adjOld')}</span><span><i id="adjb"></i>${t('adjNew')}</span></div><div id="adjpv" style="margin-top:10px"></div>${row('adjl', 'adjL', -40, 40)}${row('adjs', 'adjS', -60, 60)}${row('adjh', 'adjHu', -30, 30)}<div class="stack"><button class="btn pri wide" data-act="adjTake">${ic('check')}${t('camTake')}</button><button class="btn txt wide" data-act="camera" data-n="${n}">${ic('cam')}${t('adjAgain')}</button></div>`,
  );
  if (photo) {
    const sc = document.querySelector('#sheet .sc');
    if (sc) sc.classList.add('full');
    requestAnimationFrame(() => {
      pvDraw();
      pvSample();
    });
    bindPhoto(document.getElementById('pview'));
  }
  adjPreview();
}

export function snapCanvas(src, w, h) {
  const c = document.createElement('canvas'),
    k = Math.min(1, 1400 / Math.max(w, h));
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c;
}

export function pvClamp() {
  const m = 1 - 1 / app.photo.z;
  app.photo.ox = Math.max(0, Math.min(m, app.photo.ox));
  app.photo.oy = Math.max(0, Math.min(m, app.photo.oy));
  app.photo.ix = Math.max(0, Math.min(1, app.photo.ix));
  app.photo.iy = Math.max(0, Math.min(1, app.photo.iy));
}

export function pvFollow() {
  const e = 0.07 / app.photo.z,
    w = 1 / app.photo.z;
  if (app.photo.ix < app.photo.ox + e) app.photo.ox = app.photo.ix - e;
  if (app.photo.ix > app.photo.ox + w - e) app.photo.ox = app.photo.ix - w + e;
  if (app.photo.iy < app.photo.oy + e) app.photo.oy = app.photo.iy - e;
  if (app.photo.iy > app.photo.oy + w - e) app.photo.oy = app.photo.iy - w + e;
  pvClamp();
}

export function pvDraw() {
  if (!app.photo) return;
  const c = document.getElementById('pvc'),
    box = document.getElementById('pview');
  if (!c || !box) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    W = box.clientWidth,
    H = box.clientHeight;
  if (c.width !== Math.round(W * dpr)) {
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
  }
  const s = app.photo.src,
    g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(
    s,
    app.photo.ox * s.width,
    app.photo.oy * s.height,
    s.width / app.photo.z,
    s.height / app.photo.z,
    0,
    0,
    c.width,
    c.height,
  );
  const a = document.getElementById('paim');
  if (a) {
    a.style.left = (app.photo.ix - app.photo.ox) * app.photo.z * 100 + '%';
    a.style.top = (app.photo.iy - app.photo.oy) * app.photo.z * 100 + '%';
  }
}

export function pvSample() {
  if (!app.photo || !app.adjust) return;
  const box = document.getElementById('pview');
  if (!box) return;
  const s = app.photo.src,
    d = Math.max(2, Math.round((((46 / box.clientWidth) * s.width) / app.photo.z) * 0.62));
  app.adjust.base = avgColor(
    s,
    Math.max(0, Math.min(s.width - d, app.photo.ix * s.width - d / 2)),
    Math.max(0, Math.min(s.height - d, app.photo.iy * s.height - d / 2)),
    d,
  );
  adjPreview();
}

export function pvZoom(f, fx, fy) {
  const z0 = app.photo.z,
    z = Math.max(1, Math.min(6, z0 * f));
  const mx = fx == null ? (app.photo.ix - app.photo.ox) * z0 : fx,
    my = fy == null ? (app.photo.iy - app.photo.oy) * z0 : fy;
  const px = app.photo.ox + mx / z0,
    py = app.photo.oy + my / z0;
  app.photo.z = z;
  app.photo.ox = px - mx / z;
  app.photo.oy = py - my / z;
  pvClamp();
  pvFollow();
  pvDraw();
  pvSample();
}

export function bindPhoto(box) {
  if (!box) return;
  const pts = new Map();
  let g = null;
  const rel = e => {
    const r = box.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  const start = () => {
    const a = [...pts.values()];
    g = {
      z: app.photo.z,
      ox: app.photo.ox,
      oy: app.photo.oy,
      ix: app.photo.ix,
      iy: app.photo.iy,
      moved: false,
      n: a.length,
    };
    if (a.length === 1) {
      g.p = a[0];
    } else if (a.length >= 2) {
      g.d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 0.01;
      g.m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
    }
  };
  box.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    try {
      box.setPointerCapture(e.pointerId);
    } catch (_) {}
    pts.set(e.pointerId, rel(e));
    start();
    e.preventDefault();
  });
  box.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !g) return;
    pts.set(e.pointerId, rel(e));
    const a = [...pts.values()];
    if (a.length === 1 && g.p) {
      const dx = a[0][0] - g.p[0],
        dy = a[0][1] - g.p[1];
      if (Math.hypot(dx, dy) > 0.015) g.moved = true;
      if (!g.moved) return;
      app.photo.ix = g.ix + dx / app.photo.z;
      app.photo.iy = g.iy + dy / app.photo.z;
      pvClamp();
      pvFollow();
    } else if (a.length >= 2 && g.d) {
      g.moved = true;
      const d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]),
        m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2],
        z = Math.max(1, Math.min(6, (g.z * d) / g.d));
      const px = g.ox + g.m[0] / g.z,
        py = g.oy + g.m[1] / g.z;
      app.photo.z = z;
      app.photo.ox = px - m[0] / z;
      app.photo.oy = py - m[1] / z;
      pvClamp();
      app.photo.ix = Math.max(app.photo.ox, Math.min(app.photo.ox + 1 / z, app.photo.ix));
      app.photo.iy = Math.max(app.photo.oy, Math.min(app.photo.oy + 1 / z, app.photo.iy));
    }
    pvDraw();
    pvSample();
  });
  const end = e => {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId);
    pts.delete(e.pointerId);
    if (g && !g.moved && g.n === 1 && pts.size === 0 && e.type === 'pointerup') {
      app.photo.ix = app.photo.ox + p[0] / app.photo.z;
      app.photo.iy = app.photo.oy + p[1] / app.photo.z;
      pvClamp();
      pvFollow();
      pvDraw();
      pvSample();
      sfx.tap();
    }
    start();
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
  box.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const p = rel(e);
      pvZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, p[0], p[1]);
    },
    { passive: false },
  );
}

window.addEventListener('resize', () => {
  if (app.photo) pvDraw();
});

document.addEventListener('input', e => {
  if (!app.adjust) return;
  const m = { adjl: 'l', adjs: 's', adjh: 'h' }[e.target.id];
  if (m) {
    app.adjust[m] = +e.target.value;
    adjPreview();
  }
});

export function camSheet(n) {
  openSheet(
    `<h2>${t('camH', { n })}</h2><p id="camnote">${t('camP')}</p><div class="cam" id="cam"><video id="camv" playsinline muted autoplay></video><i class="aim"></i></div><div class="cta"><span class="chip" id="camsw" style="height:56px;min-width:56px;border-radius:18px"></span><button class="btn pri" id="camtake" data-act="camMeasure" disabled>${t('camMeasure')}</button></div><input type="file" accept="image/*" capture="environment" id="camf" hidden>`,
  );
  app.camera = { n, hex: null };
  const me = app.camera,
    v = document.getElementById('camv');
  const fallback = () => {
    if (app.camera !== me) return;
    const box = document.getElementById('cam');
    if (!box) return;
    box.className = 'cam nocam';
    box.innerHTML = `<button class="btn ton" data-act="camFile">${ic('cam')}${t('camPhoto')}</button>`;
    document.getElementById('camnote').textContent = t('camNo');
  };
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
    fallback();
    return;
  }
  navigator.mediaDevices
    .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
    .then(st => {
      if (app.camera !== me) {
        st.getTracks().forEach(x => x.stop());
        return;
      }
      app.camera.stream = st;
      v.srcObject = st;
      const pl = v.play();
      if (pl && pl.catch) pl.catch(() => {});
      app.camera.iv = setInterval(() => {
        const w = v.videoWidth,
          h = v.videoHeight;
        if (!w || app.camera !== me) return;
        const sz = Math.max(8, Math.round(Math.min(w, h) * 0.07));
        camShow(avgColor(v, (w - sz) / 2, (h - sz) / 2, sz));
      }, 250);
    })
    .catch(fallback);
}

document.addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  if (e.target.id === 'camf' && app.camera) {
    const n = app.camera.n,
      img = new Image();
    img.onload = () => {
      const c = snapCanvas(img, img.naturalWidth || img.width, img.naturalHeight || img.height);
      URL.revokeObjectURL(img.src);
      const d = Math.max(2, Math.round(Math.min(c.width, c.height) * 0.05));
      adjSheet(n, avgColor(c, (c.width - d) / 2, (c.height - d) / 2, d), c);
    };
    img.src = URL.createObjectURL(f);
  }
  if (e.target.id === 'impf') {
    const rd = new FileReader();
    rd.onload = () => {
      e.target.value = '';
      importText(rd.result);
    };
    rd.readAsText(f);
  }
});
