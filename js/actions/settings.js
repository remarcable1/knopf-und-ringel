import { KEY } from '../config.js';
import { go, render } from '../core/router.js';
import { app, load, player, save } from '../core/state.js';
import { t } from '../i18n/index.js';
import { buzz, sfx } from '../lib/feedback.js';
import { closeSheet, confirmSheet } from '../ui/sheet.js';
import { applyTheme } from '../ui/theme.js';
import { settingsSheet } from '../views/settings.js';
import { ACTIONS } from './registry.js';

Object.assign(ACTIONS, {
  settings() {
    sfx.tap();
    settingsSheet();
  },

  fsz(d) {
    app.data.fs = +d.v;
    save();
    applyTheme();
    sfx.tap();
    settingsSheet();
  },

  askWipe() {
    confirmSheet(t('wipeQ'), 'wipe');
  },

  wipe() {
    app.data.players = [];
    app.data.active = null;
    save();
    closeSheet(true);
    app.form = { av: 0 };
    app.route = { view: 'home' };
    try {
      history.replaceState({ view: 'home' }, '');
    } catch (e) {}
    render(true);
  },

  askFactory() {
    confirmSheet(t('factoryQ'), 'factory', null, t('factory'));
  },

  factory() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {}
    app.data = load();
    app.sides = {};
    applyTheme();
    ACTIONS.wipe();
  },

  askReset() {
    confirmSheet(t('resetQ', { name: player().name }), 'reset');
  },

  reset() {
    const p = player();
    p.done = {};
    p.task = {};
    save();
    closeSheet();
    go('home', null, true);
  },

  lang(d) {
    app.data.lang = d.l;
    save();
    applyTheme();
    render(false);
    if (app.data.players.length) settingsSheet();
  },

  theme(d) {
    app.data.theme = d.m;
    save();
    applyTheme();
    render(false);
    settingsSheet();
  },

  sound(d) {
    app.data.sound = !!+d.v;
    save();
    sfx.tap();
    settingsSheet();
  },

  motion(d) {
    app.data.motion = !!+d.v;
    save();
    applyTheme();
    sfx.tap();
    settingsSheet();
  },

  drawerSet(d) {
    app.data.drawer = !!+d.v;
    save();
    sfx.tap();
    render(false);
    settingsSheet();
  },

  haptic(d) {
    app.data.haptic = !!+d.v;
    save();
    buzz(15);
    settingsSheet();
  },
});
