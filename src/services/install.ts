/* Installieren über das Pop-up des Browsers. Das können Chrome, Edge und Samsung Internet, Safari nicht. */
import { showToast } from '../stores/toast';

/** Fehlt in den Typen von TypeScript, weil es nicht jeder Browser kennt */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

let installPrompt: InstallPromptEvent | null = null;

window.addEventListener('beforeinstallprompt', event => {
  // Verhindert den eigenen Hinweis des Browsers, das Pop-up kommt erst beim Klick
  event.preventDefault();
  installPrompt = event as InstallPromptEvent;
});

export async function installApp() {
  if (!installPrompt) {
    showToast('Tipp im Browser-Menü auf „App installieren“ oder „Zum Startbildschirm hinzufügen“.');
    return;
  }
  const { prompt } = { prompt: installPrompt.prompt.bind(installPrompt) };
  // Jedes Ereignis lässt sich nur einmal verwenden
  installPrompt = null;
  await prompt();
}
