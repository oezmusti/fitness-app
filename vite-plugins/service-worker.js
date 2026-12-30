/*
  Vorlage für den Service Worker: Er speichert alle Dateien der App auf dem Gerät, damit sie offline läuft.
  Kennung und Dateiliste setzt serviceWorkerPlugin.ts beim Build ein.
*/

/** Nicht ändern: Daran erkennt die App ihre eigenen Speicher aus früheren Versionen. */
const CACHE_PREFIX = 'fitness-';
const CACHE_NAME = CACHE_PREFIX + '__VERSION__';

/** Dateiname -> SHA-256-Prüfsumme */
const FILES = '__FILES__';

const REPLY_TIMEOUT = 1500;

const getAppCacheNames = async () => (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX));

async function calculateChecksum(response) {
  const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

/** Unveränderte Dateien kommen aus dem alten Speicher, das spart Daten. */
async function findUnchangedFile(oldCaches, file, checksum) {
  for (const cache of oldCaches) {
    const response = await cache.match(file);
    if (response && (await calculateChecksum(response.clone())) === checksum) return response;
  }
  return null;
}

/** Die Prüfsumme stellt sicher, dass nie alte und neue Dateien gemischt werden. */
async function downloadFile(file, checksum) {
  const url = `${file}?v=${encodeURIComponent(checksum.slice(0, 12))}`;
  const response = await fetch(url, { cache: 'reload', integrity: `sha256-${checksum}` });
  if (!response.ok) throw new Error(`${file} fehlt`);
  return response;
}

async function install() {
  const oldCaches = await Promise.all((await getAppCacheNames()).map(name => caches.open(name)));
  const cache = await caches.open(CACHE_NAME);
  try {
    await Promise.all(
      Object.entries(FILES).map(async ([file, checksum]) => {
        const response =
          (await findUnchangedFile(oldCaches, file, checksum)) ?? (await downloadFile(file, checksum));
        await cache.put(file, response);
      }),
    );
  } catch (error) {
    // Unvollständig: Die bisherige Version bleibt in Betrieb
    await caches.delete(CACHE_NAME);
    throw error;
  }
  await self.skipWaiting();
}

/** Aktuelle App-Versionen antworten und laden sich selbst neu. Ganz alte antworten nicht. */
function canReloadItself(client) {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(false), REPLY_TIMEOUT);
    channel.port1.onmessage = () => {
      clearTimeout(timer);
      resolve(true);
    };
    client.postMessage('version', [channel.port2]);
  });
}

async function reloadOutdatedClients() {
  for (const client of await self.clients.matchAll({ type: 'window' })) {
    if (!(await canReloadItself(client))) client.navigate(client.url).catch(() => {});
  }
}

async function activate() {
  const oldCacheNames = (await getAppCacheNames()).filter(name => name !== CACHE_NAME);
  await Promise.all(oldCacheNames.map(name => caches.delete(name)));
  await self.clients.claim();
  // Nicht darauf warten, sonst blockiert die Aktivierung das Neuladen
  if (oldCacheNames.length) reloadOutdatedClients();
}

async function respond(request) {
  const cache = await caches.open(CACHE_NAME);
  return (await cache.match(request, { ignoreSearch: true })) ?? fetch(request);
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => event.waitUntil(activate()));
self.addEventListener('fetch', event => {
  const isOwnFile = new URL(event.request.url).origin === location.origin;
  if (event.request.method === 'GET' && isOwnFile) event.respondWith(respond(event.request));
});
