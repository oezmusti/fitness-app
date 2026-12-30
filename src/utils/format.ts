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
