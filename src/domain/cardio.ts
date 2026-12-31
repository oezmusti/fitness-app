/* Kardio: Dauer, Tempo und Steigung statt Kilo und Wiederholungen */
import type { CardioField, CurrentInterval, PerformedExercise, PerformedInterval } from '../types';
import { formatNumber, parseNumber } from '../utils/format';
import { findExercise } from './exercises';

/** heading steht über der Spalte, name wird vorgelesen. */
export const CARDIO_FIELDS: Record<
  CardioField,
  { heading: string; name: string; format: (value: string) => string }
> = {
  minutes: { heading: 'Min.', name: 'Minuten', format: value => `${value} Min.` },
  distance: { heading: 'km', name: 'Kilometer', format: value => `${value} km` },
  speed: { heading: 'km/h', name: 'Tempo in km/h', format: value => `${value} km/h` },
  incline: { heading: 'Steig. %', name: 'Steigung in Prozent', format: value => `${value} % Steigung` },
  level: { heading: 'Stufe', name: 'Stufe', format: value => `Stufe ${value}` },
};

const FIELD_ORDER = Object.keys(CARDIO_FIELDS) as CardioField[];

/** Was sich bei dieser Übung eintragen lässt. Bei Kraftübungen ist die Liste leer. */
export const getCardioFields = (exerciseName: string): CardioField[] =>
  findExercise(exerciseName)?.cardioFields ?? [];

export const isCardio = (exerciseName: string) => getCardioFields(exerciseName).length > 0;

/** Offene Abschnitte für ein neues Training, vorausgefüllt mit den letzten Werten */
export const createIntervals = (
  lastIntervals: PerformedInterval[] | undefined,
  targetMinutes: string,
): CurrentInterval[] =>
  (lastIntervals ?? [{ minutes: targetMinutes }]).map(interval => ({ ...interval, isDone: false }));

/** Abgehakte Abschnitte zum Speichern. Leere Felder fallen weg. */
export const getPerformedIntervals = (intervals: CurrentInterval[]): PerformedInterval[] =>
  intervals
    .filter(interval => interval.isDone && parseNumber(interval.minutes) > 0)
    .map(interval => {
      const values = FIELD_ORDER.map(field => [field, parseNumber(interval[field])] as const);
      return {
        ...Object.fromEntries(values.filter(([, value]) => value)),
        minutes: parseNumber(interval.minutes),
      };
    });

export const sumMinutes = (intervals: PerformedInterval[]) =>
  intervals.reduce((sum, { minutes }) => sum + minutes, 0);

/** Kardio-Minuten über mehrere Übungen */
export const sumCardioMinutes = (exercises: PerformedExercise[]) =>
  sumMinutes(exercises.flatMap(({ intervals = [] }) => intervals));

/** Zum Beispiel „5 Min. · 6 km/h, 20 Min. · 10 km/h · 1 % Steigung“ */
export const formatIntervals = (intervals: PerformedInterval[]): string =>
  intervals
    .map(interval =>
      FIELD_ORDER.flatMap(field => {
        const value = interval[field];
        return value ? [CARDIO_FIELDS[field].format(formatNumber(value, 2))] : [];
      }).join(' · '),
    )
    .join(', ');
