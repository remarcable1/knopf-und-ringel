import { captain, gull, octopus } from './figures.js';
import { inside } from './logo.js';

/* Gemeinsame Rückseite der einseitigen Schatzkarten, 630 x 910 wie die Vorderseiten in scenes.js.
   Beide Hälften sind gleich aufgebaut, wie bei einer Spielkarte: oben der Käpt'n, unten auf dem Kopf die Krake.
   In der Mitte steckt ein Knopf in einem Ring, die Spielregel als Bild. */

const [W, H, X, Y] = [630, 910, 315, 455],
  GOLD = '#ffc93f',
  EDGE = '#c98a0a';

const beams = Array.from({ length: 16 }, (_, i) => {
  const at = deg => {
    const r = (deg * Math.PI) / 180;
    return `${Math.round(X + 620 * Math.cos(r))} ${Math.round(Y + 620 * Math.sin(r))}`;
  };
  return `M${X} ${Y}L${at(i * 22.5 - 5.6)}L${at(i * 22.5 + 5.6)}z`;
}).join('');

/* Kleine Knöpfe und Ringe im Wechsel, spiegelgleich um die Mitte */
const dots = [];
for (let row = -5; row <= 5; row++)
  for (let col = -3; col <= 3; col++) {
    if ((row + col) % 2) continue;
    const [x, y] = [X + col * 68, Y + row * 68];
    dots.push(
      row % 2
        ? `<circle cx="${x}" cy="${y}" r="11" fill="#2f7fa8"/>`
        : `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="#2f7fa8" stroke-width="6"/>`,
    );
  }

const half = (figure, name) =>
  `${inside(gull(''), 62, 78, 104)}<g transform="translate(${W} 0) scale(-1 1)">${inside(gull(''), 62, 78, 104)}</g>${inside(figure, 202, 74, 226)}
<path id="cbarc" d="M${X - 131} ${Y}a131 131 0 0 1 262 0" fill="none"/><text fill="#5a3000" font-size="39" font-weight="600" letter-spacing="1" text-anchor="middle" style="font-family:var(--display)"><textPath href="#cbarc" startOffset="50%">${name}</textPath></text>`;

const hole = (x, y) => `<circle cx="${X + x}" cy="${Y + y}" r="9" fill="#8f2212"/>`;

/** name: Name des Spiels, schon für HTML vorbereitet (gameName). */
export const cardBack = name => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
<rect width="${W}" height="${H}" fill="#14527c"/><path d="${beams}" fill="#1b6492"/>${dots.join('')}
<rect x="22" y="22" width="${W - 44}" height="${H - 44}" rx="30" fill="none" stroke="${EDGE}" stroke-width="13"/><rect x="22" y="22" width="${W - 44}" height="${H - 44}" rx="30" fill="none" stroke="${GOLD}" stroke-width="8"/><rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="18" fill="none" stroke="${GOLD}" stroke-width="3"/>
<circle cx="${X}" cy="${Y + 5}" r="168" fill="#0b3350"/><circle cx="${X}" cy="${Y}" r="166" fill="${EDGE}"/><circle cx="${X}" cy="${Y}" r="160" fill="${GOLD}"/><circle cx="${X}" cy="${Y}" r="112" fill="${EDGE}"/><circle cx="${X}" cy="${Y}" r="107" fill="#0f3550"/>
<circle cx="${X}" cy="${Y + 6}" r="82" fill="#a82a17"/><circle cx="${X}" cy="${Y}" r="82" fill="#f2553d"/><circle cx="${X}" cy="${Y}" r="62" fill="none" stroke="#d63f2a" stroke-width="7"/>${hole(-19, -19)}${hole(19, -19)}${hole(-19, 19)}${hole(19, 19)}
${half(captain('', 'happy'), name)}<g transform="rotate(180 ${X} ${Y})">${half(octopus('', 'happy'), name)}</g></svg>`;
