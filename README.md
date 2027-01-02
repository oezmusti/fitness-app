# Boost

Web-App für Training und Ernährung. Läuft auf dem iPhone vom Home-Bildschirm, auch ohne Internet.

- Trainingspläne, Sätze mit Kilo und Wiederholungen, Vergleich und Monatsanalyse
- Kardio mit Dauer, Tempo, Steigung, Strecke oder Stufe, auch in mehreren Abschnitten
- 237 Übungen mit Anleitung und Muskelfigur, fast alle mit Bildern
- Eigene Übungen anlegen, auch für Kardio
- 56 Rezepte zum Kochen, tägliche Essensideen, Tagebuch mit Kalorien und Protein
- Kalorien- und Proteinbedarf nach Mifflin-St. Jeor, Ziel wählbar
- Barcode-Scan über Open Food Facts
- Trainingspläne als JSON-Datei teilen und laden

Alle Einträge bleiben in einer Datenbank auf dem Gerät (IndexedDB). In diesem Repo liegen keine persönlichen Daten. Backup-Dateien bitte nie hier hochladen.

## Lokal starten

Einmalig installieren: [Node.js](https://nodejs.org) (LTS-Version), [Git](https://git-scm.com) und [VS Code](https://code.visualstudio.com). Dann im Terminal:

```bash
git clone https://github.com/oezmusti/fitness-app.git
cd fitness-app
npm install
npm run dev
```

Die App läuft danach unter http://localhost:5173 und zeigt Änderungen sofort an. VS Code schlägt beim Öffnen des Ordners passende Erweiterungen vor. Mit Prettier wird der Code beim Speichern automatisch formatiert.

Online erscheint im normalen Browser statt der App die Landingpage mit der Anleitung zum Installieren. Die App selbst öffnet sich nur vom Home-Bildschirm. Lokal siehst du immer die App, die Landingpage liegt unter http://localhost:5173/?landing.

Die lokale App hat eigene Einträge. Sie sieht und ändert nichts von dem, was auf dem Handy gespeichert ist.

| Befehl           | Wofür                                                            |
| ---------------- | ---------------------------------------------------------------- |
| `npm run dev`    | App beim Entwickeln starten                                      |
| `npm run check`  | Format, Regeln, Tests und Build prüfen, am besten vor jedem Push |
| `npm run format` | Alle Dateien formatieren                                         |
| `npm run test`   | Nur die Tests ausführen                                          |

## Änderungen veröffentlichen

```bash
git pull
# etwas ändern und ausprobieren
npm run check
git add .
git commit -m "Kurz beschreiben, was sich ändert"
git push
```

Nach jedem Push auf `main` prüft und baut GitHub die App und stellt sie online. Den Stand zeigt der Reiter [Actions](https://github.com/oezmusti/fitness-app/actions). Schlägt dort etwas fehl, bleibt die bisherige Version online. Geräte laden die neue Version beim nächsten Öffnen von selbst.

## Aufbau

React, TypeScript und Vite, dazu [Zustand](https://zustand.docs.pmnd.rs) für die Daten. Namen im Code sind englisch, Kommentare und Texte der App deutsch.

```
public/          Bilder und Symbole
src/
  pages/         Alle Seiten, nach Bereichen sortiert
  components/    Wiederverwendbare Bausteine wie Knöpfe, Listen und Diagramme
  hooks/         Wiederverwendbares Verhalten, zum Beispiel die Wischgeste
  data/          Rezepte, Lebensmittel, Übungen
  domain/        Berechnungen ohne Oberfläche, mit Tests
  stores/        Einträge, Navigation und Hinweise
  services/      Backup, Barcode, Produktdatenbank, Updates
  storage/       Speichern auf dem Gerät
  styles/        Aussehen, Farben stehen oben in base.css
  types.ts       Datentypen
vite-plugins/    Erzeugt beim Build den Offline-Speicher
```

| Ich möchte …                 | Datei                                                                 |
| ---------------------------- | --------------------------------------------------------------------- |
| Farben ändern                | `src/styles/base.css`                                                 |
| ein Rezept ergänzen          | `src/data/recipes.ts`                                                 |
| eine Übung ergänzen          | `src/data/exercises.ts`, Bilder in `public/img` (optional)            |
| die Startseite ändern        | `src/pages/today/TodayPage.tsx`                                       |
| den Instagram-Kontakt ändern | `src/config.ts`                                                       |
| die Landingpage ändern       | `src/pages/landing/LandingPage.tsx`                                   |
| eine neue Seite anlegen      | Datei in `src/pages`, dann eintragen in `App.tsx` und `navigation.ts` |
| etwas Neues dauerhaft merken | `AppData` in `src/types.ts`, ändern mit `updateData`                  |

Zwei Dinge sollten so bleiben, sonst passen vorhandene Einträge nicht mehr: die kurzen Namen in `src/storage/storageFormat.ts` und die Namen vorhandener Übungen.

## Lizenzen Dritter

- `public/img/`: Übungsbilder aus [Workout Guide](https://github.com/bryllim/workout-guide) von Bryl Lim, auf Basis von [Everkinetic](https://github.com/everkinetic/data). `pullover-*.png` und `ek-*.png` stammen direkt aus Everkinetic. Lizenz [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Geändert: Ausschnitt, Format, Strichstärke, Farbe. Die geänderten Bilder stehen unter derselben Lizenz.
- Muskelfigur in `src/data/muscleFigure.ts`: [react-native-body-highlighter](https://www.npmjs.com/package/react-native-body-highlighter) von Hicham Elabbassi, MIT, siehe `public/figur-LICENSE.txt`.
- Schriftzug im Logo: gezeichnet auf Basis von [Inter](https://github.com/rsms/inter), SIL Open Font License.
- Pakete wie React und [zxing-wasm](https://github.com/Sec-ant/zxing-wasm): Die Lizenzen sammelt der Build in `dist/paket-lizenzen.md`.
- Produktdaten zur Laufzeit: [Open Food Facts](https://de.openfoodfacts.org), ODbL.
