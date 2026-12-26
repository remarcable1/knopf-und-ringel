import { captain, octopus } from './figures.js';

/* Das Logo: Käpt'n Knopf und Krake Ringel schauen aus der Truhe. Das Schloss ist ein Knopf in einem Ring. */

const WOOD = '#b5652f',
  DARK = '#7b3e19',
  GOLD = '#ffc93f',
  EDGE = '#c98a0a';

export const inside = (svg, x, y, w) =>
  svg.replace(/<svg class="[^"]*"/, `<svg x="${x}" y="${y}" width="${w}" height="${w}"`);

const rays = Array.from({ length: 12 }, (_, i) => {
  const [a, b] = [i * 30 - 6, i * 30 + 9].map(d => (d * Math.PI) / 180),
    at = r => `${Math.round(256 + 420 * Math.cos(r))} ${Math.round(250 + 420 * Math.sin(r))}`;
  return `M256 250L${at(a)}L${at(b)}z`;
}).join('');

const strap = x =>
  `<rect x="${x}" y="292" width="40" height="146" fill="${GOLD}" stroke="${EDGE}" stroke-width="5"/><g fill="${EDGE}"><circle cx="${x + 20}" cy="322" r="6"/><circle cx="${x + 20}" cy="408" r="6"/></g>`;

const crew = `<path d="M84 320V178C84 40 428 40 428 178v142z" fill="${WOOD}" stroke="${DARK}" stroke-width="8"/>
<path d="M112 320V188c0-106 288-106 288 0v132z" fill="#4c2410"/><path d="M84 178C84 40 428 40 428 178" fill="none" stroke="${GOLD}" stroke-width="17"/><path d="M84 178v120M428 178v120" stroke="${GOLD}" stroke-width="17"/>
${inside(octopus('', 'happy'), 240, 116, 208)}${inside(captain('', 'happy'), 60, 104, 224)}
<rect x="66" y="286" width="380" height="158" rx="20" fill="${WOOD}" stroke="${DARK}" stroke-width="8"/><path d="M72 340h368M72 392h368" stroke="${DARK}" stroke-width="5" opacity=".55"/>${strap(104)}${strap(368)}
<rect x="60" y="276" width="392" height="32" rx="14" fill="${GOLD}" stroke="${EDGE}" stroke-width="6"/>
<circle cx="256" cy="362" r="62" fill="${EDGE}"/><circle cx="256" cy="357" r="60" fill="${GOLD}"/><circle cx="256" cy="357" r="43" fill="#16355f"/><circle cx="256" cy="360" r="32" fill="#a82a17"/><circle cx="256" cy="356" r="32" fill="#f2553d"/><g fill="#8f2212"><circle cx="246" cy="346" r="5.500"/><circle cx="266" cy="346" r="5.500"/><circle cx="246" cy="366" r="5.500"/><circle cx="266" cy="366" r="5.500"/></g>`;

/** Das App-Symbol als Quadrat. round: Eckenradius, scale: kleiner für Symbole, die das Handy rund zuschneidet. */
export const appIcon = (round = 0, scale = 1) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="appicon"><rect width="512" height="512" rx="${round}"/></clipPath></defs><g clip-path="url(#appicon)"><rect width="512" height="512" fill="#5cc8e0"/><path d="${rays}" fill="#8fe0ee"/>
<path d="M0 418c43-22 85-22 128 0s85 22 128 0 85-22 128 0 85 22 128 0v94H0z" fill="#29a9c4"/>
<g transform="translate(${256 - 256 * scale} ${256 - 256 * scale}) scale(${scale})">${crew}</g>
<path d="M0 456c43 22 85 22 128 0s85-22 128 0 85 22 128 0 85-22 128 0v56H0z" fill="#0f7f9c"/></g></svg>`;

/** Das kleine Logo neben dem Namen, ohne Hintergrund. */
export const logo = (cls = '') =>
  `<svg class="logo${cls && ` ${cls}`}" viewBox="44 72 424 384" aria-hidden="true">${crew}</svg>`;
