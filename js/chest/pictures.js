import { app, player } from '../core/state.js';

/* Es gibt Truhen mit rundem und flachem Deckel, mit und ohne Geheimfach. Die App zeigt immer die eigene.
   app.data.lid: 'arch' oder 'flat'. app.data.drawer: true, false oder null (weiß die App noch nicht). */
const SIZES = {
  chest: { open: [657, 887], closed: [760, 603], jam: [760, 585], half: [760, 832], drawer: [760, 642] },
  flat: { open: [682, 887], closed: [760, 505], jam: [760, 421], half: [760, 765], drawer: [760, 620] },
};

export const isFlat = () => app.data.lid === 'flat';

/** Das Kind kennt das Geheimfach schon. */
export const knowsDrawer = () => app.data.drawer === true && !!player()?.secret;

/** Bild der Truhe: open, closed, jam, half oder drawer. */
export function chestPicture(name, cls = '', flat = isFlat()) {
  const kind = flat ? 'flat' : 'chest',
    [w, h] = SIZES[kind][name];
  return `<img${cls && ` class="${cls}"`} src="./assets/img/${kind}-${name}.webp" alt="" width="${w}" height="${h}">`;
}
