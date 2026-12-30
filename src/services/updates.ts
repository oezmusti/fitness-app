/* Neue Versionen laden: auf Übersichtsseiten sofort wechseln, sonst nachfragen */
import { create } from 'zustand';
import { isPreview } from '../config';
import { isMainPage, useNavigation } from '../stores/navigation';
import { showToast } from '../stores/toast';
import { isTyping } from '../utils/dom';

/** Steht isWaiting auf true, zeigt die App den Hinweis „Neue Version ist da“. */
export const useUpdate = create<{ isWaiting: boolean }>(() => ({ isWaiting: false }));

let registration: ServiceWorkerRegistration | null = null;
let isUpdateReady = false;

export const reloadApp = () => location.reload();

function applyUpdate() {
  if (!isUpdateReady) return;
  const { page } = useNavigation.getState().view;
  if (!isTyping() && (isMainPage(page) || page === 'settings')) {
    isUpdateReady = false;
    reloadApp();
  } else {
    useUpdate.setState({ isWaiting: true });
  }
}

/**
 * Meldet den Service Worker an, der die App offline verfügbar macht (siehe vite-plugins).
 * Beim Entwickeln mit "npm run dev" gibt es ihn nicht, damit Änderungen sofort sichtbar sind.
 */
export async function startUpdates() {
  if (import.meta.env.DEV || isPreview || !('serviceWorker' in navigator)) return;
  const { serviceWorker } = navigator;

  let hadController = Boolean(serviceWorker.controller);
  serviceWorker.addEventListener('controllerchange', () => {
    // Beim allerersten Start gibt es noch keine alte Version
    if (hadController) {
      isUpdateReady = true;
      applyUpdate();
    }
    hadController = true;
  });
  // Der neue Service Worker fragt, ob die App sich selbst neu lädt
  serviceWorker.addEventListener('message', event => {
    if (event.data === 'version') event.ports[0]?.postMessage('ok');
  });
  serviceWorker.startMessages();

  try {
    registration = await serviceWorker.register('sw.js', { updateViaCache: 'none' });
  } catch {
    return;
  }
  useNavigation.subscribe(applyUpdate);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    applyUpdate();
    registration?.update().catch(() => {});
  });
}

export async function searchForUpdates() {
  if (!registration) return showToast('Updates gibt es nur in der installierten App.');
  showToast('Ich suche nach Updates …');
  try {
    await registration.update();
    const hasNewVersion = registration.installing || registration.waiting || isUpdateReady;
    showToast(
      hasNewVersion
        ? 'Neue Version wird geladen. Die App startet gleich neu.'
        : 'Du hast die neueste Version.',
    );
  } catch {
    showToast('Gerade nicht erreichbar. Bist du online?');
  }
}
