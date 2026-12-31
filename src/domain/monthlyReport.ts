/* Auswertungen für die Monatsanalyse */
import type { FoodLogEntry, IsoDate, IsoMonth, Muscle, Workout } from '../types';
import { getMuscleLoads } from './exercises';
import { sumNutrition } from './nutrition';
import { getStrength } from './training';

export const getEntriesOfMonth = <Entry extends { date: IsoDate }>(entries: Entry[], month: IsoMonth) =>
  entries.filter(entry => entry.date.startsWith(month));

/** Bester Kraftwert je Übung, ohne Kardio */
function getBestStrengths(workouts: Workout[]): Map<string, number> {
  const bestStrengths = new Map<string, number>();
  for (const { name, sets } of workouts.flatMap(workout => workout.exercises)) {
    if (!sets.length) continue;
    bestStrengths.set(name, Math.max(bestStrengths.get(name) ?? 0, getStrength(sets)));
  }
  return bestStrengths;
}

/** Veränderung in Prozent für alle Übungen, die in beiden Monaten vorkommen, die größte zuerst */
export function compareStrengths(workouts: Workout[], previousWorkouts: Workout[]) {
  const previousStrengths = getBestStrengths(previousWorkouts);
  return [...getBestStrengths(workouts)]
    .flatMap(([name, strength]) => {
      const previousStrength = previousStrengths.get(name);
      return previousStrength ? [{ name, change: (strength / previousStrength - 1) * 100 }] : [];
    })
    .sort((a, b) => b.change - a.change);
}

/** Durchschnitt pro Tag mit Einträgen. Heute zählt nicht mit, weil der Tag noch nicht vorbei ist. */
export function getAverageNutrition(foodLog: FoodLogEntry[], month: IsoMonth, today: IsoDate) {
  const entries = getEntriesOfMonth(foodLog, month).filter(entry => entry.date < today);
  const dayCount = new Set(entries.map(entry => entry.date)).size;
  if (!dayCount) return null;
  const { kcal, protein } = sumNutrition(entries);
  return { kcal: kcal / dayCount, protein: protein / dayCount, dayCount };
}

/** Sätze pro Muskel, das Meiste zuerst. Unterstützende Muskeln zählen halb. */
export function getSetsPerMuscle(workouts: Workout[]) {
  const setsPerMuscle = new Map<Muscle, number>();
  for (const { name, sets } of workouts.flatMap(workout => workout.exercises)) {
    if (!sets.length) continue;
    for (const [muscle, load] of getMuscleLoads(name)) {
      setsPerMuscle.set(muscle, (setsPerMuscle.get(muscle) ?? 0) + load * sets.length);
    }
  }
  return [...setsPerMuscle].map(([muscle, sets]) => ({ muscle, sets })).sort((a, b) => b.sets - a.sets);
}
