export function luminance(hex) {
  const h = String(hex).replace('#', '');
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export const ink = c => (luminance(c) >= 150 ? '#14201B' : '#fff');

export function shade(hex, a) {
  const h = String(hex).replace('#', ''),
    tg = luminance(hex) < 70 ? 255 : 0;
  return (
    '#' +
    [0, 2, 4]
      .map(i => ('0' + Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - a) + tg * a).toString(16)).slice(-2))
      .join('')
  );
}

export const hex2 = v => ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2);

export function hexToHsl(hex) {
  const h = hex.replace('#', '');
  let r = parseInt(h.slice(0, 2), 16) / 255,
    g = parseInt(h.slice(2, 4), 16) / 255,
    b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    l = (mx + mn) / 2;
  let hh = 0,
    sa = 0;
  if (mx !== mn) {
    const d = mx - mn;
    sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh *= 60;
  }
  return [hh, sa, l];
}

export function hslToHex(h, sa, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * sa,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  const f = v => ('0' + Math.max(0, Math.min(255, Math.round((v + m) * 255))).toString(16)).slice(-2);
  return '#' + f(r) + f(g) + f(b);
}

/* Lichtkante auf den Rundungen: Farbe Richtung Weiß */
export function glow(hex, a) {
  const h = String(hex).replace('#', '');
  return (
    '#' +
    [0, 2, 4]
      .map(i =>
        ('0' + Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - a) + 255 * a).toString(16)).slice(-2),
      )
      .join('')
  );
}
