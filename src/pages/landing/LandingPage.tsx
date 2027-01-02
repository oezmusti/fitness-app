import type { ReactNode } from 'react';
import { Button } from '../../components/buttons';
import { SectionTitle } from '../../components/layout';
import { Logo } from '../../components/Logo';
import { Toast } from '../../components/Toast';
import { exercises } from '../../data/exercises';
import { recipes } from '../../data/recipes';
import { showToast } from '../../stores/toast';
import { Sources } from '../settings/Sources';
import { ExistingEntries } from './ExistingEntries';
import { InstallSteps } from './InstallSteps';
import { installApp } from '../../services/install';

const INSTALL_SECTION_ID = 'installieren';

const FEATURES = [
  {
    title: 'Training',
    text: `Eigene Pläne, ${exercises.length} Übungen mit Anleitung, auch eigene, und der Vergleich zum letzten Mal.`,
  },
  {
    title: 'Ernährung',
    text: `${recipes.length} einfache Rezepte, tägliche Ideen und ein Tagebuch mit Barcode-Scan.`,
  },
  {
    title: 'Fortschritt',
    text: 'Kraft und Gewicht als Verlauf, dazu jeden Monat eine Auswertung.',
  },
];

/** Zeile mit Überschrift und Erklärung */
const InfoRow = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="row">
    <div>
      <b>{title}</b>
      <span className="muted">{children}</span>
    </div>
  </div>
);

async function copyLink() {
  try {
    await navigator.clipboard.writeText(location.origin + location.pathname);
    showToast('Link kopiert.');
  } catch {
    showToast('Kopieren geht hier nicht. Nimm den Link aus der Adresszeile.');
  }
}

const Hero = () => (
  <section className="landing-hero">
    <div>
      <h1>Training und Ernährung in einer App</h1>
      <p>
        Boost ist kostenlos, ohne Konto und ohne Werbung. Du installierst es direkt aus dem Browser, einen App
        Store brauchst du nicht.
      </p>
      <div className="install-buttons">
        <Button onClick={() => document.getElementById(INSTALL_SECTION_ID)?.scrollIntoView()}>
          Auf dem iPhone installieren
        </Button>
        <Button onClick={installApp}>Auf Android installieren</Button>
      </div>
    </div>
    <img
      src="landing/app.png"
      width="780"
      height="1560"
      alt="Startseite von Boost mit Wochenübersicht, Kalorien und dem nächsten Training"
    />
  </section>
);

/** Erscheint im normalen Browser anstelle der App, siehe utils/launchMode.ts */
export const LandingPage = () => (
  <div className="landing">
    <main>
      <header className="landing-header">
        <Logo />
      </header>
      <ExistingEntries />
      <Hero />

      <div className="list">
        {FEATURES.map(({ title, text }) => (
          <InfoRow key={title} title={title}>
            {text}
          </InfoRow>
        ))}
      </div>

      <div id={INSTALL_SECTION_ID}>
        <SectionTitle title="So installierst du Boost auf dem iPhone" />
        <InstallSteps />
        <p className="note">
          Du hast den Link in WhatsApp oder Instagram geöffnet? Dann öffne ihn zuerst in Safari.{' '}
          <button type="button" className="inline-link" onClick={copyLink}>
            Link kopieren
          </button>
        </p>
        <p className="note">
          Android und Computer: In Chrome findest du im Menü „Zum Startbildschirm hinzufügen“ oder „App
          installieren“.
        </p>
      </div>

      <SectionTitle title="Das solltest du wissen" />
      <div className="list">
        <InfoRow title="Starte Boost immer über das Symbol">
          Die App vom Home-Bildschirm hat ihren eigenen Speicher. Im Browser siehst du deine Einträge nicht.
        </InfoRow>
        <InfoRow title="Mach regelmäßig ein Backup">
          Löschst du die App oder verlierst du dein iPhone, sind die Einträge weg. Ein Backup speicherst du in
          den Einstellungen von Boost, am besten in iCloud Drive.
        </InfoRow>
        <InfoRow title="Neues iPhone">
          Installiere Boost dort neu und lade dein Backup in den Einstellungen.
        </InfoRow>
        <InfoRow title="Internet">
          Nach dem ersten Start läuft Boost auch offline. Nur neue Produkte per Barcode und Updates brauchen
          Internet.
        </InfoRow>
      </div>

      <SectionTitle title="Deine Daten bleiben bei dir" />
      <div className="list">
        <InfoRow title="Kein Server, kein Konto">
          Trainings, Mahlzeiten, Gewicht und Profil werden nur auf deinem Gerät gespeichert. Niemand sonst
          kann sie sehen, auch nicht die Entwickler von Boost.
        </InfoRow>
        <InfoRow title="Kein Tracking">Boost nutzt keine Werbung, keine Cookies und keine Statistik.</InfoRow>
        <InfoRow title="Barcode-Scan">
          Dabei fragt Boost die freie Datenbank Open Food Facts nach dem Produkt. Übertragen werden die Nummer
          und wie bei jeder Internetseite deine IP-Adresse. Das Kamerabild bleibt auf dem Gerät.
        </InfoRow>
        <InfoRow title="Laden der App">
          Seite und Updates kommen von GitHub Pages. GitHub sieht dabei deine IP-Adresse, aber keine Einträge.
        </InfoRow>
        <InfoRow title="Backups und Pläne">
          Sie verlassen dein Gerät nur, wenn du sie selbst speicherst oder teilst.
        </InfoRow>
      </div>

      <Sources />
      <p className="note">
        Der Code ist öffentlich: <a href="https://github.com/oezmusti/fitness-app">Boost auf GitHub</a>
      </p>
    </main>
    <Toast />
  </div>
);
