# Fitness

Web-App für Training und Ernährung. Läuft auf dem iPhone vom Home-Bildschirm, auch ohne Internet.

- Trainingspläne, Sätze mit Kilo und Wiederholungen, Vergleich und Monatsanalyse
- 56 Rezepte zum Kochen, tägliche Essensideen, Tagebuch mit Kalorien und Protein
- Barcode-Scan über Open Food Facts

Alle Einträge bleiben in einer Datenbank auf dem Gerät (IndexedDB). In diesem Repo liegen keine persönlichen Daten. Backup-Dateien bitte nie hier hochladen.

## Aufbau

HTML, CSS und JavaScript ohne Build-Schritt: `app.js` (App), `data.js` (Rezepte, Übungen), `style.css`, `sw.js` (Offline-Speicher). Nach einer Änderung an einer Datei muss sich die Kennung `V` in `sw.js` ändern, damit Geräte die neue Fassung laden.

## Lizenzen Dritter

- `img/`: Übungsbilder aus [Workout Guide](https://github.com/bryllim/workout-guide) von Bryl Lim, auf Basis von [Everkinetic](https://github.com/everkinetic/data). `pullover-*.svg` stammt direkt aus Everkinetic. Lizenz [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Geändert: Ausschnitt, Strichstärke, Farbe. Die geänderten Bilder stehen unter derselben Lizenz.
- `vendor/`: [zxing-wasm](https://github.com/Sec-ant/zxing-wasm), MIT, siehe `vendor/LICENSE-zxing-wasm.txt`.
- Produktdaten zur Laufzeit: [Open Food Facts](https://de.openfoodfacts.org), ODbL.
