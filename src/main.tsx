import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startUpdates } from './services/updates';
import { loadData } from './stores/appData';
import './styles/index.css';

async function startApp() {
  // Erst laden, dann anzeigen: So ist nie kurz eine leere App zu sehen
  await loadData();
  createRoot(document.getElementById('root') as HTMLElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  // Bittet den Browser, die Einträge nicht automatisch zu löschen
  navigator.storage?.persist?.();
  startUpdates();
}

startApp();
