import { captain, octopus, pet } from '../art/figures.js';

export const ICONS = {
  gear: '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></g>',
  speaker:
    '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  more: '<g fill="currentColor"><circle cx="5.500" cy="12" r="2.100"/><circle cx="12" cy="12" r="2.100"/><circle cx="18.500" cy="12" r="2.100"/></g>',
  lock: '<path d="M7.500 10.500V8a4.500 4.500 0 0 1 9 0v2.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><rect x="5" y="10.500" width="14" height="10" rx="3" fill="currentColor"/>',
  arrow:
    '<path d="M12 19.500V5M5.500 11.500L12 5l6.500 6.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  redo: '<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4.500V9h4.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',

  home: '<path d="M4.5 11.2 12 4.5l7.5 6.7V19a1 1 0 0 1-1 1h-4v-5.5h-5V20h-4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" fill="currentColor"/>',
  map: '<g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.500l5-2 6 2 5-2v13l-5 2-6-2-5 2z"/><path d="M8 13.500l1.500-2M12 10.500h1.500M15 13l3 3M18 13l-3 3"/></g>',
  bars: '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3.500" y="4" width="17" height="6.500" rx="2"/><rect x="3.500" y="13.500" width="17" height="6.500" rx="2"/></g><g fill="currentColor"><circle cx="8" cy="7.250" r="1.500"/><circle cx="16" cy="16.750" r="1.500"/></g><g fill="none" stroke="currentColor" stroke-width="1.400"><circle cx="16" cy="7.250" r="1.500"/><circle cx="8" cy="16.750" r="1.500"/></g>',
  ring: '<g fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="8.500"/></g><circle cx="12" cy="12" r="4" fill="currentColor"/>',
  duo: '<g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="8" cy="8" r="3.200"/><circle cx="17" cy="9.500" r="2.600"/><path d="M2.500 19.500c0-4 2-6 5.500-6s5.500 2 5.500 6M16 15c3.500-.5 5.500 1.500 5.500 4.500"/></g>',
  chest:
    '<g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"><path d="M3.500 11c0-4 2-6 5-6h7c3 0 5 2 5 6zM3.500 11h17v8.500h-17z"/><path d="M10.500 10v4h3v-4" fill="currentColor"/></g>',
  tilt: '<g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M6 12l1.500-8h9L18 12zM6 12l-3 8h18l-3-8"/></g>',
  book: '<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H11a1 1 0 0 1 1 1v14.2c-.9-.8-2-1.2-3.2-1.2H6.5A1.5 1.5 0 0 1 5 16.5zM19 5.5A1.5 1.5 0 0 0 17.5 4H13a1 1 0 0 0-1 1v14.2c.9-.8 2-1.2 3.2-1.2h2.3a1.5 1.5 0 0 0 1.500-1.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  back: '<path d="M14.5 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  check:
    '<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
  eye: '<path d="M2.500 12s3.500-6.500 9.500-6.500S21.500 12 21.500 12s-3.500 6.500-9.500 6.500S2.500 12 2.500 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  palette:
    '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.300 0 2-.9 2-1.900 0-1.300-1-1.600-1-2.600s.8-1.500 1.800-1.500h2.200a3.500 3.500 0 0 0 3.500-3.500C20.500 6.900 16.700 3.500 12 3.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="11" r="1.300" fill="currentColor"/><circle cx="11" cy="7.500" r="1.300" fill="currentColor"/><circle cx="15.500" cy="8.500" r="1.300" fill="currentColor"/>',
  cam: '<path d="M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9A1.500 1.500 0 0 1 18.500 19h-13A1.500 1.500 0 0 1 4 17.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.200" fill="none" stroke="currentColor" stroke-width="2"/>',
  print:
    '<path d="M7 8V4h10v4M7 17H5.500A1.500 1.500 0 0 1 4 15.500v-6A1.500 1.500 0 0 1 5.500 8h13A1.500 1.500 0 0 1 20 9.500v6a1.500 1.500 0 0 1-1.500 1.500H17M7 14h10v6H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  close:
    '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  share:
    '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14.5V3.8M7.8 7.6L12 3.4l4.2 4.2"/><path d="M8.5 10.5H7A2 2 0 0 0 5 12.5v6A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1.5"/></g>',
  zin: '<path d="M12 6v12M6 12h12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  zout: '<path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
};

export const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/** Das Zeichen des Spiels: ein Knopf in seinem Ring. */
export const logo = (cls = '') =>
  `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25.500" r="21" fill="#a8690a"/><circle cx="24" cy="23" r="21" fill="#ffc93c"/><path d="M9 17A16.500 16.500 0 0 1 20 7" fill="none" stroke="#fff2bf" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="23" r="14" fill="#12405a"/><circle cx="24" cy="24.500" r="9.500" fill="#a82a1b"/><circle cx="24" cy="22.500" r="9.500" fill="#ee4f38"/><circle cx="21" cy="19.500" r="3" fill="#ffab9c"/></svg>`;

export const avatar = p => `<span class="av a${p.av % 6}">${pet(p.av)}</span>`;

/** Beide Helden zusammen. */
export const crew = () => `<div class="crew">${captain()}${octopus()}</div>`;
