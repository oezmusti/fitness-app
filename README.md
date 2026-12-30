# Boost

Web-App für Training und Ernährung. Läuft auf dem iPhone vom Home-Bildschirm, auch ohne Internet.

- Trainingspläne, Sätze mit Kilo und Wiederholungen, Vergleich und Monatsanalyse
- 119 Übungen mit Bildern, Anleitung und Muskelfigur
- 56 Rezepte zum Kochen, tägliche Essensideen, Tagebuch mit Kalorien und Protein
- Kalorien- und Proteinbedarf nach Mifflin-St. Jeor, Ziel wählbar
- Barcode-Scan über Open Food Facts

Alle Einträge bleiben in einer Datenbank auf dem Gerät (IndexedDB). In diesem Repo liegen keine persönlichen Daten. Backup-Dateien bitte nie hier hochladen.

## Aufbau

HTML, CSS und JavaScript ohne Build-Schritt: `app.js` (App), `data.js` (Rezepte, Übungen), `style.css`, `sw.js` (Offline-Speicher). Nach einer Änderung an einer Datei müssen sich die Kennung `V` und ihre Prüfsumme in `sw.js` ändern, damit Geräte die neue Fassung laden.

## Lizenzen Dritter

- `img/`: Übungsbilder aus [Workout Guide](https://github.com/bryllim/workout-guide) von Bryl Lim, auf Basis von [Everkinetic](https://github.com/everkinetic/data). `pullover-*.png` und `ek-*.png` stammen direkt aus Everkinetic. Lizenz [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Geändert: Ausschnitt, Format, Strichstärke, Farbe. Die geänderten Bilder stehen unter derselben Lizenz.
- Muskelfigur in `data.js`: [react-native-body-highlighter](https://www.npmjs.com/package/react-native-body-highlighter) von Hicham Elabbassi, MIT, siehe `figur-LICENSE.txt`.
- Schriftzug im Logo: gezeichnet auf Basis von [Inter](https://github.com/rsms/inter), SIL Open Font License.
- `vendor/`: [zxing-wasm](https://github.com/Sec-ant/zxing-wasm), MIT, siehe `vendor/LICENSE-zxing-wasm.txt`.
- Produktdaten zur Laufzeit: [Open Food Facts](https://de.openfoodfacts.org), ODbL.
