import type { IsoDate, SupplementDay } from '../types';

export const getTakenIds = (log: SupplementDay[], date: IsoDate): string[] =>
  log.find(day => day.date === date)?.takenIds ?? [];

/** Hakt ein Supplement ab oder entfernt den Haken wieder. */
export function toggleTaken(log: SupplementDay[], date: IsoDate, id: string): SupplementDay[] {
  const oldIds = getTakenIds(log, date);
  const takenIds = oldIds.includes(id) ? oldIds.filter(oldId => oldId !== id) : [...oldIds, id];
  return [...log.filter(day => day.date !== date), { date, takenIds }];
}
