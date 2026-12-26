import { render } from '../core/router.js';
import { app } from '../core/state.js';
import {
  adjHex,
  adjSheet,
  camSheet,
  colorSheet,
  mixSheet,
  pvZoom,
  setColorFor,
  snapCanvas,
} from '../features/colors.js';
import { sfx } from '../lib/feedback.js';
import { closeSheet } from '../ui/sheet.js';
import { ACTIONS } from './registry.js';

Object.assign(ACTIONS, {
  color(d) {
    colorSheet(+d.n);
  },

  camera(d) {
    camSheet(+d.n);
  },

  camFile() {
    const i = document.getElementById('camf');
    if (i) i.click();
  },

  camMeasure() {
    if (!app.camera || !app.camera.hex) return;
    const n = app.camera.n,
      hex = app.camera.hex,
      v = document.getElementById('camv');
    let ph = null;
    try {
      if (v && v.videoWidth) ph = snapCanvas(v, v.videoWidth, v.videoHeight);
    } catch (e) {}
    sfx.step();
    adjSheet(n, hex, ph);
  },

  zoom(d) {
    if (app.photo) pvZoom(+d.d > 0 ? 1.5 : 1 / 1.5);
  },

  mix(d) {
    mixSheet(+d.n);
  },

  mixTake() {
    if (!app.mix) return;
    setColorFor(app.mix.n, app.mix.hex);
    app.mix = null;
    sfx.step();
    closeSheet();
    render(false);
  },

  adjTake() {
    if (!app.adjust) return;
    const hex = adjHex();
    setColorFor(app.adjust.n, hex);
    app.adjust = null;
    app.photo = null;
    sfx.step();
    closeSheet();
    render(false);
  },

  setColor(d) {
    setColorFor(+d.n, d.c);
    closeSheet();
    render(false);
  },
});
