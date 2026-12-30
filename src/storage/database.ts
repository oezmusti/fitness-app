/* Speicher: IndexedDB auf dem Gerät, localStorage nur als Ersatz */
import { DATABASE_NAME, STORAGE_KEY, STORE_NAME } from '../config';

let database: IDBDatabase | null = null;

export function openDatabase(): Promise<void> {
  return new Promise(resolve => {
    try {
      const request = indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
      request.onsuccess = () => {
        database = request.result;
        resolve();
      };
      request.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readFromDatabase(): Promise<string | null> {
  return new Promise(resolve => {
    if (!database) return resolve(null);
    const request = database.transaction(STORE_NAME).objectStore(STORE_NAME).get(STORAGE_KEY);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => resolve(null);
  });
}

/** Liefert den gespeicherten Text oder null. */
export async function readStorage(): Promise<string | null> {
  return (await readFromDatabase()) || localStorage.getItem(STORAGE_KEY);
}

export function writeStorage(text: string, onError: () => void): void {
  if (database) {
    try {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(text, STORAGE_KEY);
      transaction.onabort = transaction.onerror = onError;
      return;
    } catch {
      // Weiter mit localStorage
    }
  }
  try {
    localStorage.setItem(STORAGE_KEY, text);
  } catch {
    onError();
  }
}
