<img src="./icon-512.png" width="160" alt="Logo: Käpt’n Knopf und Krake Ringel in der Schatztruhe" />

# Knopf & Ringel

Die Begleit-App zur Schatztruhe aus dem 3D-Drucker. Gespielt wird mit den echten Riegeln auf dem Tisch. Die App erzählt die Geschichte, zeigt den Aufbau Schritt für Schritt, gibt Tipps und sammelt Münzen.

Die App ist eine Web-App ohne Framework und ohne Build-Schritt. Was hier liegt, läuft genau so im Browser. Nach dem ersten Öffnen funktioniert sie ohne Internet.

## Veröffentlichen

1. Diese App hat ihr eigenes Repository.
2. Das Repository öffentlich stellen (_Settings, General, Danger Zone, Change visibility_). Mit einem kostenlosen GitHub-Konto geht GitHub Pages nur so.
3. Unter _Settings, Pages_ bei _Branch_ `main` und `/ (root)` wählen und speichern. Nach ein bis zwei Minuten ist die App online.
4. Heft und Karten erst aus der veröffentlichten App drucken. Dann steht automatisch der richtige QR-Code darauf.

## Aufbau

| Ordner             | Inhalt                                                           |
| ------------------ | ---------------------------------------------------------------- |
| `index.html`       | Startseite, lädt Stile und `js/main.js`                          |
| `js/config.js`     | Name, Version, Muster der Riegel, Farben                         |
| `js/core/`         | Spielstand, Schätze, Fortschritt, Seitenwechsel, Offline-Betrieb |
| `js/views/`        | was auf den Seiten und in den Fenstern steht                     |
| `js/actions/`      | was die Knöpfe tun                                               |
| `js/chest/`        | Zeichnung der Riegel und der Truhe                               |
| `js/art/`          | Logo, Figuren, Inseln, Münzen                                    |
| `js/features/`     | Teilen, Farben, Sichern                                          |
| `js/print/`        | Heft und Karten zum Ausdrucken, wird erst bei Bedarf geladen     |
| `js/i18n/`         | Texte in Deutsch, Englisch, Französisch und Spanisch             |
| `css/`             | Stile, nach Bereichen getrennt                                   |
| `assets/`          | Schriften und Bilder der Truhe                                   |
| `sw.js`            | speichert die App auf dem Gerät                                  |
| `tools/`, `tests/` | Werkzeuge und Tests, werden von der App nicht geladen            |

## Etwas ändern

1. Datei ändern. Neue Texte immer in allen vier Sprachen ergänzen.
2. In `js/config.js` die `APP_VERSION` erhöhen. Ohne neue Version bekommen installierte Apps die Änderung nicht.
3. `npm run release` trägt Version, Dateiliste und Namen in `sw.js`, `index.html` und `manifest.webmanifest` ein.
4. `npm test` prüft Schätze, Texte und Dateiliste. `npm run test:e2e` spielt alle Schätze im Browser durch.

`npm start` startet die App zum Ausprobieren auf dem eigenen Computer. Ein Doppelklick auf `index.html` reicht nicht, weil Browser Module nur über eine Adresse laden.

## Gut zu wissen

- Der Name des Spiels steht nur in `js/config.js` unter `NAME`, für jede Sprache einzeln.
- Knopf = 1, Ring = 0. Die Muster in `RODS` passen zu den 3D-Druckdateien und zu allen 105 Schätzen. Nicht ändern.
- `KEY` in `js/config.js` und `PREFIX` in `sw.js` nie ändern, sonst gehen Spielstände verloren.
- Die Zeichnung der offenen Truhe rechnet in Millimetern (`js/chest/chest.js`, `css/chest.css`). `inside.webp`, `roof.webp` und `front.webp` sind genau darauf zugeschnitten, ebenso die Bilder mit `-flat` für den flachen Deckel.
- Es gibt Truhen mit rundem oder flachem Deckel, mit oder ohne Geheimfach. `app.data.lid` und `app.data.drawer` merken sich, welche das Kind hat, `js/chest/pictures.js` liefert das passende Bild. Nach dem Geheimfach fragt die App erst nach dem ersten Schatz, damit es eine Überraschung bleibt.
- Schatzkarten: `CARD_PRINT` in `js/config.js` verschiebt den Druck in Millimetern (`front_x_mm`, `front_y_mm`, `back_x_mm`, `back_y_mm`) und legt die Wendekante fest (`flip_edge`). Dort steht auch, in welcher Ansicht die Werte gelten. In der App stellt man das unter „Druck verrutscht?“ ein.
- Auf den Karten keine CSS-Verläufe verwenden, sondern Verläufe im SVG. Sonst entsteht ein weißer Strich, wenn jemand das PDF verschiebt.
- Die Geschichte: Schätze vor den Möwen schützen. Von einer Flut ist nirgends die Rede.
- Die Landschaften der Inseln (`js/art/scenes.js`) stehen auf den Karten und in der App, die Farben dazu in `css/land.css`.
- Die Truhe ist eine räumliche Zeichnung mit CSS. Ob Safari sie richtig zeigt, sieht man nur im Browser selbst, die Tests laufen in Chromium.
- Das Logo steht in `js/art/logo.js`. Die `icon-*.png` sind daraus erzeugt.
- `MW_URL` in `js/config.js` ist der Link zu MakerWorld. Solange er leer ist, zeigt die App ihn nirgends.

Schriften: Fredoka und Lexend, beide unter der SIL Open Font License. Die Lizenztexte liegen in `assets/fonts/`.
