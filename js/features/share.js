import { captain, waves } from '../art/figures.js';
import { chestSVG, INSIDE } from '../chest/chest.js';
import { LEVEL_COLORS } from '../config.js';
import { publicURL } from '../core/shared-link.js';
import { app } from '../core/state.js';
import { t } from '../i18n/index.js';
import { ink } from '../lib/color.js';
import { esc } from '../lib/text.js';
import { text } from '../print/parts.js';
import { qrSVG } from '../print/qr.js';
import { gameName } from '../ui/chrome.js';
import { ic } from '../ui/icons.js';
import { logo } from '../art/logo.js';
import { openSheet } from '../ui/sheet.js';
import { colorOf } from '../ui/theme.js';

const W = 1080,
  H = 1350,
  FONT = './assets/fonts/fredoka-latin-wght-normal.woff2';

/* Das Bild entsteht aus einer SVG-Datei. Die darf nichts nachladen, also stecken Schrift und Truhe darin. */
const dataURI = async url => {
  const blob = await (await fetch(url)).blob();
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
};

const at = (svg, x, y, w, h) =>
  svg.replace(/<svg( class="[^"]*")?/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);

const CSS = `text{font-family:Fredoka,sans-serif;font-weight:600;text-anchor:middle}.l{text-anchor:start}
.lbls circle{fill:#fffdf7;stroke:#7a4a26;stroke-width:.8}.lbls text{fill:#4a2a10}.mk{fill:none}
.slot rect{fill:rgba(30,14,4,.34);stroke:#ffe9bf;stroke-width:.9;stroke-dasharray:4 3}.slot text{fill:#ffe9bf}`;

export function cardSVG(x, font, inside) {
  const L = LEVEL_COLORS[x.lv],
    name = esc(t('lv')[x.lv]),
    title = t('task', { n: x.n }),
    pill = Math.round(name.length * 19 + 64),
    chest = chestSVG('all', { bars: x.clues.map(s => ({ s })), href: inside }),
    rest = x.open.map(s => s.rod).sort((a, b) => a - b),
    size = 88,
    url = publicURL();
  const chips = rest
    .map((n, i) => {
      const c = colorOf(n),
        cx = 726 + (i % 3) * (size + 14) + size / 2,
        cy = 560 + Math.floor(i / 3) * (size + 14) + size / 2;
      return `<rect x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" rx="${size * 0.26}" fill="${c}" stroke="#000" stroke-opacity=".25" stroke-width="3"/><text x="${cx}" y="${cy + size * 0.18}" font-size="${size * 0.52}" fill="${ink(c)}">${n}</text>`;
    })
    .join('');
  const [back, front] = waves().match(/<svg.*?<\/svg>/g);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>@font-face{font-family:Fredoka;src:url(${font});font-weight:300 900}${CSS}</style>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8edbea"/><stop offset="1" stop-color="#d6f5f4"/></linearGradient><rect width="${W}" height="${H}" fill="url(#sky)"/>
<g color="#29a9c4">${at(back, -60, 1190, 1400, 170)}</g><g color="#0f7f9c">${at(front, -160, 1240, 1400, 120)}</g>
${at(logo(), 56, 48, 84, 84)}<text class="l" x="160" y="108" font-size="50" fill="#06384a">${gameName()}</text>
<rect x="${W - 56 - pill}" y="58" width="${pill}" height="64" rx="32" fill="${L.s}"/><text x="${W - 56 - pill / 2}" y="101" font-size="32" fill="${L.si}">${name}</text>
${at(chest, 40, 172, 640, 1155)}
<text class="l" x="724" y="300" font-size="${Math.min(70, Math.floor(560 / title.length))}" fill="#06384a">${esc(title)}</text>
<text class="l" x="726" y="356" font-size="31" fill="#0a4356" ${t('shareQ').length > 20 ? 'textLength="310" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(t('shareQ'))}</text>
<text class="l" x="726" y="530" font-size="34" fill="#06384a">${esc(text().rest)}</text>${chips}
${url ? `<rect x="742" y="990" width="200" height="200" rx="20" fill="#fff"/>${at(qrSVG(url + '#a' + x.n), 756, 1004, 172, 172)}` : at(captain(), 744, 978, 236, 280)}</svg>`;
}

export async function makeCard(x) {
  const [font, inside] = await Promise.all([FONT, INSIDE].map(dataURI)),
    img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cardSVG(x, font, inside));
  await img.decode();
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  /* Safari zeichnet eingebettete Bilder erst beim zweiten Mal sicher mit */
  for (let i = 0; i < 2; i++) {
    c.getContext('2d').drawImage(img, 0, 0);
    await new Promise(r => setTimeout(r, 60));
  }
  return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('leer'))), 'image/png'));
}

export function shareSheet(x) {
  const can = !!navigator.share;
  openSheet(
    `<h2>${t('share')}</h2><div class="shcard" id="shc"><div class="shph"></div></div><p class="note">${t('shareNote')}</p><div class="stack"><button class="btn pri wide" data-act="${can ? 'shareGo' : 'copyLink'}" id="shgo" disabled>${ic('share')}${t(can ? 'shareBtn' : 'copyLink')}</button><button class="btn txt wide" data-act="saveImg" id="shsave" disabled>${t('saveImg')}</button></div>`,
  );
  const enable = id => document.getElementById(id)?.removeAttribute('disabled');
  const done = () => {
    const box = document.getElementById('shc');
    if (!box || app.shareImage?.n !== x.n) return;
    box.innerHTML = `<img src="${app.shareImage.url}" alt="${esc(t('task', { n: x.n }))}">`;
    enable('shgo');
    enable('shsave');
  };
  const key = [x.n, app.data.lang, ...app.data.colors].join();
  if (app.shareImage?.key === key) return done();
  makeCard(x)
    .then(blob => {
      if (app.shareImage) URL.revokeObjectURL(app.shareImage.url);
      app.shareImage = { n: x.n, key, blob, url: URL.createObjectURL(blob) };
      done();
    })
    .catch(() => {
      app.shareImage = null;
      enable('shgo');
    });
}
