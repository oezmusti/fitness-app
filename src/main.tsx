import { type ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { LandingPage } from './pages/landing/LandingPage';
import { startUpdates } from './services/updates';
import { loadData } from './stores/appData';
import './styles/index.css';
import { shouldShowLandingPage } from './utils/launchMode';

const render = (content: ReactNode) =>
  createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode>{content}</StrictMode>);

async function start() {
  // Erst laden, dann anzeigen: So ist nie kurz eine leere App zu sehen
  await loadData();
  if (shouldShowLandingPage()) {
    render(<LandingPage />);
    return;
  }
  render(<App />);
  // Bittet den Browser, die Einträge nicht automatisch zu löschen
  navigator.storage?.persist?.();
  startUpdates();
}

start();
