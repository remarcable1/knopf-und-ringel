/* Inselbilder für die Schatzkarten. Eine Karte ist 630 x 910 groß, die Truhe liegt in der Mitte darüber.
   Zu sehen sind deshalb vor allem der untere rechte Rand, der linke Rand und der Himmel oben. */

const cloud = (x, y, s, fill, o = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 40h150a21 21 0 0 0-6-40c-8-30-50-34-64-8C58-18 32-6 32 12 8 6-14 26 0 40z" fill="${fill}" opacity="${o}"/>`;

const star = (x, y, r, fill) =>
  `<path transform="translate(${x} ${y}) scale(${r})" d="M0-1L.24-.24 1 0 .24.24 0 1-.24.24-1 0-.24-.24z" fill="${fill}"/>`;

const sea = (y, a, b) =>
  `<path d="M0 ${y}c50-22 100-22 158 0s105 22 157 0 105-22 158 0 105 22 157 0v360H0z" fill="${a}"/><path d="M0 ${y + 40}c50-18 100-18 158 0s105 18 157 0 105-18 158 0 105 18 157 0v320H0z" fill="${b}"/>`;

const ground = (y, edge, fill) =>
  `<path d="M0 ${y + 26}C120 ${y - 18} 470 ${y - 30} 630 ${y + 8}V910H0z" fill="${edge}"/><path d="M0 ${y + 40}C120 ${y - 4} 470 ${y - 16} 630 ${y + 22}V910H0z" fill="${fill}"/>`;

const leaf = (x, y, turn, s, fill) =>
  `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s})" d="M0 0c26-40 84-52 150-30-20 8-26 14-34 24-12-4-20 0-28 10-12-6-22-2-30 8C40 4 20 2 0 0z" fill="${fill}"/>`;

const fronds = (x, y, s) =>
  [
    [-172, '#26854a'],
    [-140, '#2f9e58'],
    [-105, '#38ad63'],
    [-62, '#2f9e58'],
    [-22, '#26854a'],
    [12, '#1f7a42'],
  ]
    .map(([a, f]) => leaf(x, y, a, s, f))
    .join('');

const bat = (x, y, s) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0l5-9 4 6 4-6 5 9c10-12 26-12 38-4-10 0-14 6-15 14-6-5-12-4-15 2-4-5-9-4-17 6-8-10-13-11-17-6-3-6-9-7-15-2-1-8-5-14-15-14C-26-12-10-12 0 0z" fill="#4b3a86"/>`;

const SCENES = [
  /* Übungsstrand: Meer, Sand, Sonnenschirm und Eimer */
  `<circle cx="330" cy="40" r="86" fill="#ffd34d"/><circle cx="330" cy="40" r="122" fill="#ffd34d" opacity=".35"/>${cloud(430, 520, 0.9, '#fff')}${cloud(-70, 300, 0.7, '#fff')}
  ${sea(610, '#5cc6dc', '#2fa9c6')}${ground(690, '#fff3cf', '#f8dc9a')}
  <path d="M552 890V610" stroke="#8c5626" stroke-width="12" stroke-linecap="round"/><path d="M446 672c10-66 58-94 106-94s96 28 106 94c-22-20-38-20-54 0-18-22-34-22-52 0-18-22-34-22-52 0-16-20-32-20-54 0z" fill="#e8402f"/><path d="M500 672c0-54 22-86 52-94 30 8 52 40 52 94-18-22-34-22-52 0-18-22-34-22-52 0z" fill="#fff"/>
  <path d="M496 822h66l-10 66h-46z" fill="#2f80ed"/><path d="M490 822h78" stroke="#1d5cb0" stroke-width="12" stroke-linecap="round"/><path d="M498 818c4-42 58-42 62 0" fill="none" stroke="#1d5cb0" stroke-width="6"/>
  <path d="M604 838l8 17 18 2-13 13 3 18-16-8-16 8 3-18-13-13 18-2z" fill="#ff8a5c" stroke="#ff8a5c" stroke-width="7" stroke-linejoin="round"/><path d="M4 850l7 14 16 2-11 11 2 16-14-7-14 7 2-16-11-11 16-2z" fill="#ff8a5c" stroke="#ff8a5c" stroke-width="6" stroke-linejoin="round"/>`,
  /* Palmeninsel: Dschungelblätter und hohe Palme */
  `${cloud(250, 40, 0.8, '#fff', 0.8)}${sea(640, '#6fd0cf', '#3fb5bd')}<path d="M0 760C60 660 170 700 230 700h180c70-90 160-90 220-40v250H0z" fill="#64bf6b"/>${ground(780, '#4aa857', '#7fd07f')}
  <path d="M548 900c-14-110-6-200 26-290" fill="none" stroke="#8a5528" stroke-width="28" stroke-linecap="round"/><path d="M536 850l28-6M534 800l28-4M537 750l28-2M544 700l27 2M556 655l26 6" stroke="#6d3f1a" stroke-width="5" stroke-linecap="round"/>${fronds(574, 612, 0.86)}<circle cx="562" cy="622" r="12" fill="#7a4a1f"/><circle cx="586" cy="626" r="12" fill="#8c5626"/>
  ${leaf(-20, 910, -78, 1.1, '#26854a')}${leaf(-26, 900, -48, 0.9, '#2f9e58')}${leaf(640, 910, -140, 0.7, '#2f9e58')}${leaf(650, 915, -165, 0.8, '#26854a')}${leaf(-14, 250, -66, 0.7, '#5cbc78')}${leaf(-20, 262, -20, 0.5, '#7fd09a')}`,
  /* Nebelbucht: Leuchtturm im Nebel */
  `${cloud(240, 34, 0.9, '#fff', 0.7)}${cloud(-60, 200, 0.8, '#fff', 0.8)}<path d="M556 560L300 470v170z" fill="#fff3b8" opacity=".9"/>${sea(730, '#7fa9cf', '#5f8fbb')}
  <path d="M430 910c10-70 60-100 120-100s90 30 100 100z" fill="#73879a"/><path d="M516 842l16-250h50l16 250z" fill="#fff"/><path d="M528 655h58l4 56h-66zM520 770h74l4 58h-82z" fill="#e8402f"/><path d="M530 594h54v-52h-54z" fill="#ffd257" stroke="#5a3329" stroke-width="5"/><path d="M518 544l39-42 39 42z" fill="#b93420"/><path d="M520 594h74" stroke="#5a3329" stroke-width="9" stroke-linecap="round"/><path d="M546 842v-30a11 11 0 0 1 22 0v30z" fill="#5a3329"/>
  ${cloud(440, 850, 1.1, '#fff', 0.92)}${cloud(-60, 690, 0.8, '#fff', 0.85)}${cloud(-80, 850, 1.3, '#fff', 0.92)}${cloud(180, 878, 1.3, '#fff', 0.85)}${cloud(540, 690, 0.7, '#fff', 0.7)}`,
  /* Vulkaninsel: Vulkan mit Lava und Funken */
  `<g fill="#fff" opacity=".6"><circle cx="556" cy="560" r="34"/><circle cx="586" cy="520" r="44"/><circle cx="540" cy="490" r="36"/><circle cx="340" cy="30" r="60"/><circle cx="270" cy="20" r="46"/></g>
  <path d="M0 740l70-60 90 90 250 0L520 600h78l110 150v170H0z" fill="#8a5040"/><path d="M520 600h78l24 34c-14 22-24-6-34 14s4 70-16 70-8-54-24-50-8 40-26 34 0-46-30-64z" fill="#ff7a2f"/><path d="M526 600h66l14 20c-26 12-66 12-94 0z" fill="#ffd257"/>
  <path d="M560 590c-6-40 10-60 2-100M540 590c-10-26-30-30-34-54M582 590c6-28 26-32 32-58" fill="none" stroke="#ff5a26" stroke-width="10" stroke-linecap="round"/>
  ${ground(790, '#5a3329', '#6e4234')}<path d="M470 910c10-40 50-30 60-62s40-20 60-40 24-8 40-14v116z" fill="#ff7a2f"/><path d="M516 910c10-24 40-20 50-44s40-16 64-30v74z" fill="#ffd257"/><path d="M0 830c26 8 18 40 44 50v30H0z" fill="#ff7a2f"/>
  <g fill="#ff7a2f"><circle cx="500" cy="500" r="7"/><circle cx="612" cy="480" r="9"/><circle cx="22" cy="560" r="8"/><circle cx="12" cy="430" r="6"/><circle cx="28" cy="310" r="5"/><circle cx="600" cy="440" r="5"/></g>`,
  /* Geisterinsel: Mond, Geist, Fledermäuse und kahler Baum */
  `<circle cx="330" cy="44" r="74" fill="#fff6cf"/><circle cx="306" cy="30" r="12" fill="#efe0a4"/><circle cx="352" cy="62" r="9" fill="#efe0a4"/>${[
    [20, 180, 14],
    [30, 420, 11],
    [500, 500, 14],
    [610, 460, 11],
    [12, 600, 10],
  ]
    .map(s => star(...s, '#fff6cf'))
    .join('')}${bat(560, 540, 1)}
  <path d="M0 760c60-50 120-30 170-20h270c60-60 130-50 190-20v200H0z" fill="#7d6bb8"/>${ground(800, '#5b4a94', '#6b59a6')}
  <path d="M18 900V640m0 90l-40-44m40 100l44-52" stroke="#3d2f66" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M492 880c-16-150 6-236 66-236s82 86 66 236c-16-26-30-26-44 0-14-26-30-26-44 0-14-26-28-26-44 0z" fill="#fff"/><path d="M600 700c10 50 12 110 8 160" stroke="#d9d0f5" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="538" cy="724" rx="10" ry="15" fill="#2a2240"/><ellipse cx="580" cy="724" rx="10" ry="15" fill="#2a2240"/><ellipse cx="559" cy="764" rx="10" ry="14" fill="#2a2240"/><circle cx="520" cy="750" r="9" fill="#ffb3c8"/><circle cx="598" cy="750" r="9" fill="#ffb3c8"/>`,
];

export const cardScene = level =>
  `<svg class="scenebg" viewBox="0 0 630 910" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[level]}</svg>`;
