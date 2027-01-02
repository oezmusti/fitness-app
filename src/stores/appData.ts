/*
  Alle gespeicherten Daten der App: Pläne, Trainings, Essen, Gewicht und Profil.

  Lesen in Komponenten:   const { plans } = useAppData();
  Ändern von überall:     updateData(data => { data.plans.push(plan); });

  Jede Änderung wird sofort auf dem Gerät gespeichert.
*/
import { produce } from 'immer';
import { create } from 'zustand';
import { isPreview, preview } from '../config';
import { registerOwnExercises } from '../domain/exercises';
import { createEmptyData } from '../domain/initialData';
import { openDatabase, readStorage, writeStorage } from '../storage/database';
import { fromStorageFormat, toStorageFormat } from '../storage/storageFormat';
import type { AppData } from '../types';
import { showToast } from './toast';

export const useAppData = create<AppData>(createEmptyData);

// Läuft vor dem Neuzeichnen, weil es vor allen Komponenten angemeldet ist
useAppData.subscribe(({ ownExercises }) => registerOwnExercises(ownExercises));

export const getData = () => useAppData.getState();

/** Ersetzt alle Daten, zum Beispiel beim Laden eines Backups. */
export function setData(data: AppData) {
  useAppData.setState(data, true);
  writeStorage(JSON.stringify(toStorageFormat(data)), () =>
    showToast('Speichern hat nicht geklappt. Mach bitte ein Backup.'),
  );
}

/** Die Änderung darf data direkt verändern, immer macht daraus eine neue Kopie. */
export function updateData(change: (data: AppData) => void) {
  setData(
    produce(getData(), data => {
      change(data);
    }),
  );
}

/** Führt eine Änderung aus und bietet danach „Rückgängig“ an. */
export function updateDataWithUndo(message: string, change: (data: AppData) => void) {
  const previousData = getData();
  updateData(change);
  showToast(message, () => setData(previousData));
}

export function replaceDataWithUndo(message: string, data: AppData) {
  const previousData = getData();
  setData(data);
  showToast(message, () => setData(previousData));
}

export const createInitialData = () => fromStorageFormat(preview?.sampleData) ?? createEmptyData();

/** Lädt die Einträge vom Gerät. Gibt es noch keine, beginnt die App leer. */
export async function loadData() {
  let storedData: AppData | null = null;
  try {
    if (!isPreview) await openDatabase();
    storedData = fromStorageFormat(JSON.parse((await readStorage()) ?? 'null'));
  } catch {
    // Nicht lesbar: Die App beginnt mit dem Anfangsstand
  }
  useAppData.setState(storedData ?? createInitialData(), true);
}
