export function formatNumber(value: number, maxDecimals = 1): string {
  return value.toLocaleString('de-DE', { maximumFractionDigits: maxDecimals });
}

/** Liest Eingaben mit Komma oder Punkt. Ungültiges wird zu 0. */
export const parseNumber = (text: unknown) => parseFloat(String(text).replace(',', '.')) || 0;

/** Zahl mit passendem Wort: pluralize(2, 'Übung', 'Übungen') ergibt „2 Übungen“. */
export const pluralize = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

export const createId = (): string => Math.random().toString(36).slice(2, 9);

/** Anteil in Prozent, höchstens 100 */
export const toPercent = (value: number, goal: number) => (goal ? Math.min(100, (value / goal) * 100) : 0);

/** Hängt eine Nummer an, wenn es den Namen schon gibt: "Push", "Push 2", "Push 3" */
export function getUniqueName(existingNames: string[], name: string): string {
  if (!existingNames.includes(name)) return name;
  let number = 2;
  while (existingNames.includes(`${name} ${number}`)) number++;
  return `${name} ${number}`;
}

/** 90 wird zu "1:30", 3661 zu "1:01:01" */
export function formatDuration(totalSeconds: number): string {
  const padToTwoDigits = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = padToTwoDigits(totalSeconds % 60);
  return hours ? `${hours}:${padToTwoDigits(minutes)}:${seconds}` : `${minutes}:${seconds}`;
}

/** Verschiebt einen Eintrag innerhalb der Liste. Verändert die Liste direkt. */
export function moveEntry<Entry>(list: Entry[], fromIndex: number, toIndex: number): void {
  list.splice(toIndex, 0, ...list.splice(fromIndex, 1));
}
