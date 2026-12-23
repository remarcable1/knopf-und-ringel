/* Zeichnungen für die Geschichte: Käpt'n Knopf, Krake Ringel, die Möwen, fünf Inseln und die Münzen. */

const INK = '#2b1b3d';

/* ---------- Gesichter: beide Figuren benutzen dieselben Augen und Münder ---------- */

const eye = (x, y, mood, side) => {
  if (mood === 'happy')
    return `<path d="M${x - 12} ${y + 4}c4-13 20-13 24 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const [dx, dy] = { think: [4, -5], look: [5, 2], worry: [0, 2] }[mood] || [side * 2.5, 1.5];
  return `<circle cx="${x}" cy="${y}" r="14" fill="#fff"/><circle cx="${x + dx}" cy="${y + dy}" r="8.5" fill="${INK}"/><circle cx="${x + dx + 3}" cy="${y + dy - 3.5}" r="3" fill="#fff"/><circle cx="${x + dx - 3}" cy="${y + dy + 3}" r="1.5" fill="#fff" opacity=".8"/>`;
};

const mouth = (x, y, mood) =>
  ({
    happy: `<path d="M${x - 15} ${y - 2}h30c0 21-30 21-30 0z" fill="#7a1f35"/><path d="M${x - 9} ${y + 10}c5-6 13-6 18 0-5 5-13 5-18 0z" fill="#ff7d92"/>`,
    worry: `<ellipse cx="${x}" cy="${y + 5}" rx="7" ry="8" fill="#7a1f35"/>`,
    think: `<path d="M${x - 8} ${y + 4}c5-3 10-3 16-1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  })[mood] ||
  `<path d="M${x - 15} ${y}c8 10 22 10 30 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;

const brows = (x1, x2, y, mood) =>
  mood === 'worry'
    ? `<path d="M${x1 - 10} ${y + 2}l16-7M${x2 + 10} ${y + 2}l-16-7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    : mood === 'think'
      ? `<path d="M${x1 - 9} ${y}h16M${x2 - 8} ${y - 5}c5-4 12-4 17 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
      : '';

/* Ärmel mit Goldrand und weißem Handschuh */
const arm = (path, x, y, extra = '') =>
  `<path d="${path}" fill="none" stroke="#17386a" stroke-width="20" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#2a63b0" stroke-width="15" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11.5" fill="#ffd257" stroke="#c98a0a" stroke-width="2"/>${extra}<circle cx="${x}" cy="${y}" r="9.5" fill="#fff" stroke="#cfd9e4" stroke-width="2"/>`;

const CAPTAIN_ARMS = {
  /* links im Bild, rechts im Bild */
  hello: [arm('M46 118c-14 2-22 10-24 20', 22, 142), arm('M146 112c14-6 20-18 21-32', 167, 74)],
  happy: [arm('M46 112c-14-6-20-18-21-32', 25, 74), arm('M146 112c14-6 20-18 21-32', 167, 74)],
  point: [
    arm(
      'M46 114c-12 0-20-2-28-6',
      17,
      106,
      '<path d="M16 105L1 99" stroke="#cfd9e4" stroke-width="10" stroke-linecap="round"/><path d="M16 105L1 99" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
    ),
    arm('M146 118c14 2 18 12 10 22', 152, 142),
  ],
  think: [arm('M46 118c-14 2-22 10-24 20', 22, 142), arm('M150 128c6 14-8 20-22 14', 124, 136)],
  worry: [arm('M46 122c-10-8-14-18-8-28', 41, 91), arm('M146 122c10-8 14-18 8-28', 151, 91)],
};
CAPTAIN_ARMS.look = CAPTAIN_ARMS.point;

/**
 * Käpt'n Knopf: ein runder Goldknopf in blauer Kapitänsjacke, mit Schnurrbart und Dreispitz.
 * mood: hello, happy, point, look, think, worry
 */
export const captain = (cls = '', mood = 'hello') => {
  const face = mood === 'point' ? 'look' : mood,
    arms = CAPTAIN_ARMS[mood] || CAPTAIN_ARMS.hello,
    front = mood === 'think' || mood === 'worry';
  return `<svg class="fig ${cls}" viewBox="0 0 192 190" aria-hidden="true">
<path d="M62 158h24v17H54c-3-9 1-14 8-17zM130 158h-24v17h32c3-9-1-14-8-17z" fill="#3a2a4d"/><path d="M52 176h36M104 176h36" stroke="#241833" stroke-width="5" stroke-linecap="round"/>
${front ? '' : arms.join('')}
<circle cx="96" cy="108" r="58" fill="#c47c0c"/><circle cx="96" cy="105" r="58" fill="#ffc23d"/><circle cx="96" cy="105" r="47" fill="#ffd670"/><path d="M50 91a48 48 0 0 1 9-16" fill="none" stroke="#fff3c9" stroke-width="6" stroke-linecap="round"/>
<path d="M43 129.500C56 140 74 144 96 144s40-4 53-14.500A58 58 0 0 1 43 129.500z" fill="#2a63b0"/><path d="M43 129.500C56 140 74 144 96 144s40-4 53-14.5" fill="none" stroke="#ffd257" stroke-width="4" stroke-linecap="round"/>
<path d="M96 146v16" stroke="#17386a" stroke-width="3"/><path d="M82 141l14 9 14-9 1 13-15-5-15 5z" fill="#ee4b36"/><circle cx="96" cy="148" r="4.5" fill="#c9331f"/><circle cx="78" cy="156" r="3.5" fill="#ffd257"/><circle cx="114" cy="156" r="3.5" fill="#ffd257"/>
${eye(76, 90, face, 1)}${eye(116, 90, face, -1)}${brows(76, 116, 73, face)}
<ellipse cx="58" cy="110" rx="8" ry="5.5" fill="#ff8a5c" opacity=".75"/><ellipse cx="134" cy="110" rx="8" ry="5.5" fill="#ff8a5c" opacity=".75"/>
<g transform="translate(0 4)">${mouth(96, 117, face)}</g>
<path d="M96 110c-5-7-16-8-22-2-4 4-9 4-12 0 0 9 8 14 17 13 8-1 14-5 17-9 3 4 9 8 17 9 9 1 17-4 17-13-3 4-8 4-12 0-6-6-17-5-22 2z" fill="#7a4a24"/><path d="M80 110c5-3 10-2 13 2M112 110c-5-3-10-2-13 2" fill="none" stroke="#a8713f" stroke-width="2.5" stroke-linecap="round"/>
<g transform="rotate(-4 96 60)"><path d="M44 58C46 26 66 8 96 8s50 18 52 50z" fill="#0f1f3b"/><path d="M12 56c20-2 30-10 42-22 10-10 24-15 42-15s32 5 42 15c12 12 22 20 42 22 1 9-8 16-19 15-20-4-42-7-65-7s-45 3-65 7c-11 1-20-6-19-15z" fill="#1d3763"/><path d="M12 56c20-2 30-10 42-22 10-10 24-15 42-15s32 5 42 15c12 12 22 20 42 22" fill="none" stroke="#ffd257" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<g transform="translate(0 14)"><circle cx="96" cy="30" r="12.5" fill="#c9d6e4"/><circle cx="96" cy="28.5" r="12.5" fill="#fff"/><circle cx="96" cy="28.5" r="8.8" fill="none" stroke="#d5dfe9" stroke-width="1.5"/><g fill="#16294b"><circle cx="92.5" cy="25" r="2"/><circle cx="99.5" cy="25" r="2"/><circle cx="92.5" cy="32" r="2"/><circle cx="99.5" cy="32" r="2"/></g></g></g>
${front ? arms.join('') : ''}</svg>`;
};

const sucker = (x, y, r = 4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffc2dc" stroke-width="2.8"/>`;

const goldRing = (x, y) =>
  `<circle cx="${x}" cy="${y + 2}" r="17" fill="none" stroke="#b87a08" stroke-width="9"/><circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#ffd257" stroke-width="8"/><path d="M${x - 12} ${y - 8}a14 14 0 0 1 8-6" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>`;

/* Außenarme: links im Bild, rechts im Bild. Der Goldring hängt am rechten. */
const OCTO_ARMS = {
  hello: [
    'M58 124c-10 22-24 32-38 26-10-5-8-18 2-18',
    'M132 124c8 14 20 14 27 0 6-12 4-26-6-36',
    [150, 64],
    [
      [50, 146],
      [37, 152, 3.4],
    ],
    [
      [145, 134],
      [159, 112, 3.4],
    ],
  ],
  happy: [
    'M58 128c-16 6-30-4-34-20-3-12-1-24 6-32',
    'M132 128c16 6 30-4 34-20 3-12 1-24-6-32',
    [156, 56],
    [
      [43, 128],
      [27, 108, 3.4],
    ],
    [
      [147, 128],
      [163, 108, 3.4],
    ],
  ],
  point: [
    'M58 124c-10 22-24 32-38 26-10-5-8-18 2-18',
    'M132 122c12 8 26 4 42-10',
    null,
    [
      [50, 146],
      [37, 152, 3.4],
    ],
    [
      [146, 125],
      [161, 118, 3.4],
    ],
  ],
  worry: [
    'M58 128c-16 6-28-8-20-24',
    'M132 128c16 6 28-8 20-24',
    null,
    [
      [44, 128],
      [37, 113, 3.4],
    ],
    [
      [146, 128],
      [153, 113, 3.4],
    ],
  ],
};
OCTO_ARMS.think = OCTO_ARMS.look = OCTO_ARMS.hello;

/** Krake Ringel: Saugnäpfe und Kopfschmuck sind Ringe. mood wie beim Käpt'n. */
export const octopus = (cls = '', mood = 'hello') => {
  const [left, right, ringAt, sl, sr] = OCTO_ARMS[mood] || OCTO_ARMS.hello,
    face = mood === 'point' ? 'look' : mood;
  return `<svg class="fig ${cls}" viewBox="0 0 190 190" aria-hidden="true">
<g fill="none" stroke="#7a4fd0" stroke-width="19" stroke-linecap="round"><path d="${left}"/><path d="M76 134c-2 26-14 40-30 42"/><path d="M114 134c2 26 14 40 30 42"/><path d="${right}"/></g><path d="M95 134v38" stroke="#6a42bb" stroke-width="19" stroke-linecap="round"/>
${sl
  .concat(sr)
  .map(s => sucker(...s))
  .join('')}${sucker(74, 156)}${sucker(64, 169, 3.4)}${sucker(116, 156)}${sucker(126, 169, 3.4)}
<path d="M95 14c36 0 57 26 57 60 0 26-10 40-20 54-6 9-68 9-74 0-10-14-20-28-20-54 0-34 21-60 57-60z" fill="#8f63e6"/><path d="M55 50c6-14 17-22 31-24" fill="none" stroke="#c3a6ff" stroke-width="7" stroke-linecap="round"/>
${eye(76, 82, face, 1)}${eye(116, 82, face, -1)}${brows(76, 116, 62, face)}${mouth(96, 108, face)}<ellipse cx="60" cy="101" rx="7" ry="4.5" fill="#ff8fbd" opacity=".8"/><ellipse cx="132" cy="101" rx="7" ry="4.5" fill="#ff8fbd" opacity=".8"/>
${ringAt ? goldRing(...ringAt) : ''}</svg>`;
};

/** Eine freche Möwe. */
export const gull = (cls = '') =>
  `<svg class="fig ${cls}" viewBox="0 0 120 90" aria-hidden="true"><path d="M46 46C36 20 22 10 4 10c10 6 10 10 12 14-6-1-8 0-10 1 12 6 14 24 34 30z" fill="#c9d8e4"/><path d="M34 52c8-18 26-26 42-22 12 3 18 12 17 22-2 18-20 26-38 24-14-2-34-2-47 4 4-14 14-24 26-28z" fill="#fff"/><path d="M58 50c4-22 20-36 42-40-8 8-6 12-8 16 6-1 8 1 10 3-14 4-16 20-32 28z" fill="#dfeaf2"/><circle cx="82" cy="42" r="4" fill="${INK}"/><path d="M76 33l12 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M92 44l24 8-22 6z" fill="#f59a23"/><circle cx="108" cy="58" r="7" fill="#ffd257" stroke="#c98a0a" stroke-width="2"/></svg>`;

const palm = (x, y, s = 1, flip = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><path d="M0 0c2-18 6-30 14-42" fill="none" stroke="#9a6231" stroke-width="7" stroke-linecap="round"/><g fill="#2f9e58"><path d="M14-42c-14-14-28-10-34 2 12-4 22-4 34-2z"/><path d="M14-42c-6-18-20-22-30-16 12 2 20 6 30 16z"/><path d="M14-42c4-18 18-20 28-12-12 0-20 4-28 12z"/></g><path d="M14-42c14-8 28-2 32 12-10-8-20-12-32-12z" fill="#26854a"/><circle cx="12" cy="-38" r="4" fill="#7a4a1f"/><circle cx="19" cy="-37" r="4" fill="#8c5626"/></g>`;

const SHORE =
  '<ellipse cx="110" cy="112" rx="104" ry="20" fill="#fff" opacity=".45"/><path d="M14 110c6-22 40-34 96-34s90 12 96 34c-16 12-176 12-192 0z" fill="#d9ab5c"/><path d="M14 107c6-22 40-34 96-34s90 12 96 34c-16 11-176 11-192 0z" fill="#f8dc9a"/>';

const ISLES = [
  /* Übungsstrand */
  `${SHORE}<path d="M66 96V34" stroke="#8c5626" stroke-width="5" stroke-linecap="round"/><path d="M24 52c6-26 24-36 42-36s36 10 42 36c-8-7-14-7-21 0-7-8-14-8-21 0-7-8-14-8-21 0-7-7-13-7-21 0z" fill="#e8402f"/><path d="M45 52c0-22 9-34 21-36 12 2 21 14 21 36-7-8-14-8-21 0-7-8-14-8-21 0z" fill="#fff"/><path d="M128 96l5-24h26l5 24z" fill="#2f80ed"/><path d="M133 72h26" stroke="#1d5cb0" stroke-width="5" stroke-linecap="round"/><path d="M135 70c2-16 20-16 22 0" fill="none" stroke="#1d5cb0" stroke-width="3"/><path d="M176 98l5-10 5 10-10-6h11z" fill="#ff8a5c" stroke="#ff8a5c" stroke-width="3" stroke-linejoin="round"/>`,
  /* Palmeninsel */
  `${SHORE}<path d="M50 88c10-20 34-28 60-28s50 8 60 28c-20-8-100-8-120 0z" fill="#64bf6b"/>${palm(84, 84, 1.25)}${palm(136, 86, 1, -1)}`,
  /* Nebelbucht */
  `${SHORE}<path d="M120 90l8-62h20l8 62z" fill="#fff"/><path d="M125.500 47h25l2 15h-29zM121.500 77h33l1.500 13h-36z" fill="#e8402f"/><path d="M124 28h28v-12h-28z" fill="#ffd257"/><path d="M121 16l17-12 17 12z" fill="#b93420"/><path d="M152 18l56-14v26z" fill="#ffe9a0" opacity=".6"/><path d="M40 92c4-18 14-26 28-26s24 8 26 26z" fill="#8296a8"/><g fill="#eef5fb"><path d="M14 66h70a10 10 0 0 0-4-19c-3-14-24-16-30-4-10-5-22 1-22 11-12-2-20 6-14 12z" opacity=".95"/><path d="M96 98h84a9 9 0 0 0-2-17c-6-10-22-8-25 0-10-7-24-3-26 6-14-4-32 4-31 11z" opacity=".85"/></g>`,
  /* Vulkaninsel */
  `${SHORE}<path d="M48 96L92 26h36l46 70z" fill="#7c4a3a"/><path d="M92 26h36l10 16c-6 8-10-2-14 4s2 22-6 22-4-18-10-16-4 12-10 10 0-14-16-14z" fill="#ff7a2f"/><path d="M96 26h28l5 8c-12 4-30 4-38 0z" fill="#ffd257"/><g fill="#d5cfd3"><circle cx="106" cy="12" r="9"/><circle cx="118" cy="4" r="11"/><circle cx="132" cy="10" r="8"/></g><path d="M56 98c8-10 20-10 26 0z" fill="#5a3329"/>${palm(178, 96, 0.6, -1)}`,
  /* Geisterinsel */
  `${SHORE}<path d="M60 96c-4-44 14-66 46-66s50 22 46 66z" fill="#6d7488"/><circle cx="88" cy="66" r="11" fill="#2a2240"/><circle cx="124" cy="66" r="11" fill="#2a2240"/><path d="M90 96V84h32v12z" fill="#2a2240"/><path d="M106 72l5 9h-10z" fill="#2a2240"/><path d="M160 92c-4-34 2-50 16-50s20 16 16 50c-5-7-8-7-11 0-4-7-7-7-10 0-3-7-7-7-11 0z" fill="#f4f0ff"/><circle cx="171" cy="60" r="3" fill="#2a2240"/><circle cx="182" cy="60" r="3" fill="#2a2240"/><ellipse cx="177" cy="70" rx="3" ry="4.500" fill="#2a2240"/><path d="M34 96V64m0 10l-12-10m12 18l11-9" stroke="#4b3a4f" stroke-width="4.500" stroke-linecap="round"/>`,
];

export const island = (level, cls = '') =>
  `<svg class="isle ${cls}" viewBox="0 0 220 134" aria-hidden="true">${ISLES[level]}</svg>`;

/* Münzen: 3 = Gold, 2 = Silber, 1 = Bronze, 0 = nur angesehen (Muschel) */
const METAL = {
  3: ['#c98a0a', '#ffd34d', '#fff0b0', '#8a5a00'],
  2: ['#8595a5', '#dbe4ec', '#ffffff', '#4c5b69'],
  1: ['#8f4f22', '#dc9259', '#f8c59c', '#5e2e0d'],
};

export function coin(value, label = '', cls = '') {
  if (!METAL[value])
    return `<svg class="coin c0 ${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7c12 0 19 10 19 19 0 5-4 7-8 8l-5 7H18l-5-7c-4-1-8-3-8-8 0-9 7-19 19-19z" fill="#f3b9a4" stroke="#c77f68" stroke-width="2.500"/><path d="M24 9v30M15 13l5 25M33 13l-5 25" stroke="#c77f68" stroke-width="2"/>${label && `<text x="24" y="31" font-size="17" fill="#6b2f1c">${label}</text>`}</svg>`;
  const [edge, face, light, ink] = METAL[value];
  return `<svg class="coin c${value} ${cls}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25.500" r="21.500" fill="${edge}"/><circle cx="24" cy="23" r="21.500" fill="${face}"/><circle cx="24" cy="23" r="16.500" fill="none" stroke="${edge}" stroke-width="2" opacity=".7"/><path d="M7.500 18A18 18 0 0 1 20 5.800" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round"/>${label ? `<text x="24" y="30" font-size="${String(label).length > 2 ? 16 : 19}" fill="${ink}">${label}</text>` : `<circle cx="24" cy="23" r="6.500" fill="none" stroke="${ink}" stroke-width="3" opacity=".6"/>`}</svg>`;
}

/** Wellen als unterer Rand. Das Muster wiederholt sich viermal, eine Runde verschiebt es um genau eine Welle. */
export const waves = () =>
  `<div class="waves" aria-hidden="true">${[0, 1]
    .map(
      () =>
        '<svg viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 24c50-24 100-24 150 0s100 24 150 0 100-24 150 0 100 24 150 0 100-24 150 0 100 24 150 0 100-24 150 0 100 24 150 0V60H0z" fill="currentColor"/></svg>',
    )
    .join('')}</div>`;

/** Beide Helden im Ruderboot. */
export const boat = (cls = '', moodC = 'hello', moodO = 'hello') => {
  const put = (svg, x, y, w) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w}" `);
  return `<svg class="boat ${cls}" viewBox="0 0 330 236" aria-hidden="true"><path d="M165 176V30" stroke="#8c5626" stroke-width="7" stroke-linecap="round"/><path d="M168 32c22-8 34 6 56-2v32c-22 8-34-6-56 2z" fill="#ee4b36"/><circle cx="195" cy="48" r="8" fill="none" stroke="#fff" stroke-width="4"/><circle cx="195" cy="48" r="2.4" fill="#fff"/>
${put(captain('', moodC), 14, 18, 158)}${put(octopus('', moodO), 158, 22, 158)}
<path d="M8 146c48 13 266 13 314 0-5 47-28 80-58 80H66c-30 0-53-33-58-80z" fill="#a4622c"/><path d="M15 172c60 11 240 11 300 0M27 197c60 9 216 9 276 0" fill="none" stroke="#7d451a" stroke-width="3.5"/><path d="M5 145c50 14 270 14 320 0" fill="none" stroke="#d08a4a" stroke-width="12" stroke-linecap="round"/><g fill="#ffd257" stroke="#c98a0a" stroke-width="2"><circle cx="62" cy="180" r="5"/><circle cx="165" cy="184" r="5"/><circle cx="268" cy="180" r="5"/></g></svg>`;
};

/** Kleine Schatzkiste. closed = wartet noch, sonst mit Gold darin. */
export const miniChest = (cls = '') =>
  `<svg class="mchest ${cls}" viewBox="0 0 64 58" aria-hidden="true"><ellipse cx="32" cy="53" rx="28" ry="4.5" fill="#5a3410" opacity=".28"/><path d="M5 27C5 12 15 5 25 5h14c10 0 20 7 20 22z" fill="#b9713a"/><path d="M5 27h54v21a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#9a5727"/><path d="M8 20c2-7 8-11 16-11h16" fill="none" stroke="#dc9a5e" stroke-width="3" stroke-linecap="round"/><path d="M13 9h7v43h-7zM44 9h7v43h-7z" fill="#ffc93c"/><path d="M4 25h56v6H4z" fill="#e0a21c"/><path d="M5 27C5 12 15 5 25 5h14c10 0 20 7 20 22v21a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="none" stroke="#5a2f0e" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

/** Kompassrose für die Schatzkarte. */
export const compass = (cls = '') =>
  `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#9a6a32" stroke-width="2"><circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="28" stroke-dasharray="2 4"/></g><path d="M50 50l17-17-8 17 8 17-17-8-17 8 8-17-8-17z" fill="#d9ad6a"/><path d="M50 4l8 38 38 8-38 8-8 38-8-38-38-8 38-8z" fill="#fbeac4" stroke="#8a5a26" stroke-width="2" stroke-linejoin="round"/><path d="M50 4l8 38-8 8z" fill="#c8452e"/><path d="M96 50l-38 8-8-8zM50 96l-8-38 8-8zM4 50l38-8 8 8z" fill="#8a5a26"/></svg>`;

/** Seeschlange, wie auf alten Karten. */
export const serpent = (cls = '') =>
  `<svg class="${cls}" viewBox="0 0 170 80" aria-hidden="true"><g fill="none" stroke="#4e9c8f" stroke-width="15" stroke-linecap="round"><path d="M56 66c0-34 34-34 34 0M108 66c0-24 26-24 26 0"/><path d="M34 66V34"/></g><path d="M150 66c0-12 6-18 14-20-2 6 0 9-2 12 2 2 2 5 1 8z" fill="#4e9c8f"/><path d="M42 36c0-14-8-22-20-22C10 14 3 21 4 29c1 7 8 9 16 9l8 6c8 2 14 0 14-8z" fill="#5fb3a4"/><path d="M36 14l6-9 1 12zM44 24l10-5-5 11z" fill="#d9744a"/><circle cx="22" cy="25" r="4.5" fill="#fff"/><circle cx="21" cy="25.5" r="2.4" fill="#2b1b3d"/><path d="M6 31c4 2 8 2 12 1" fill="none" stroke="#2b1b3d" stroke-width="2" stroke-linecap="round"/><g stroke="#9a6a32" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M12 72c6-5 12-5 18 0s12 5 18 0M58 76c6-5 12-5 18 0s12 5 18 0M108 74c6-5 12-5 18 0s12 5 18 0"/></g></svg>`;

const PETS = [
  /* Krabbe, Fisch, Seestern, Schildkröte, Wal, Papagei */
  '<g fill="#ff6b4a"><path d="M8 13c-5-4-5-9 0-10l1 4 4-2c1 5-1 8-5 8zM36 13c5-4 5-9 0-10l-1 4-4-2c-1 5 1 8 5 8z"/><ellipse cx="22" cy="25" rx="14" ry="10"/></g><path d="M9 31l-4 5M14 34l-2 5M35 31l4 5M30 34l2 5" stroke="#d9472a" stroke-width="2.500" stroke-linecap="round"/>',
  '<path d="M33 22l9-9v19z" fill="#1d7f9e"/><ellipse cx="20" cy="23" rx="16" ry="12" fill="#2bb1d4"/><path d="M20 11c3 6 3 18 0 24" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>',
  '<path d="M22 4l5.500 12L41 17.500 31 27l3 13.500-12-7-12 7L13 27 3 17.500 16.500 16z" fill="#ffc533" stroke="#ffc533" stroke-width="4" stroke-linejoin="round"/>',
  '<circle cx="37" cy="20" r="6.500" fill="#7ac267"/><path d="M9 34h6M27 34h6" stroke="#7ac267" stroke-width="7" stroke-linecap="round"/><path d="M4 32C4 18 11 11 20 11s16 7 16 21z" fill="#2f8f4e"/><path d="M14 20h12l3 12H11z" fill="#4fb36b"/>',
  '<path d="M4 25c0-10 9-15 19-15 11 0 14 8 14 13 3-1 4-4 3-8 4 2 5 12-1 16-3 6-10 7-17 7C11 38 4 34 4 25z" fill="#4a6fd6"/><path d="M8 32c8 4 20 4 28-2-3 6-9 8-15 8-6 0-10-2-13-6z" fill="#dfe8ff"/><path d="M20 9c-1-5-5-5-6-3M20 9c1-5 5-5 6-3" stroke="#7fc4ee" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
  '<path d="M12 40c-3-24 2-35 13-35 8 0 12 6 12 12 0 13-9 21-25 23z" fill="#2fa65a"/><path d="M14 38c-1-11 4-17 12-18-2 10-6 15-12 18z" fill="#f6c928"/><path d="M36 14c5 1 6 5 4 9-3-1-5-3-6-6z" fill="#3b2a1a"/>',
];
const EYES = [
  [17, 22, 27, 22],
  [11, 20],
  [18, 22, 26, 22],
  [38, 19],
  [13, 22],
  [28, 13],
];

/** Spielerbild: ein kleines Meerestier. */
export const pet = i => {
  const e = EYES[i % 6];
  let eyes = '';
  for (let k = 0; k < e.length; k += 2)
    eyes += `<circle cx="${e[k]}" cy="${e[k + 1]}" r="3" fill="#fff"/><circle cx="${e[k] + 0.4}" cy="${e[k + 1] + 0.4}" r="1.700" fill="${INK}"/>`;
  return `<svg viewBox="0 0 44 44" aria-hidden="true">${PETS[i % 6]}${eyes}</svg>`;
};
