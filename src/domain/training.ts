/* Pläne, laufendes Training und Verlauf */
import type {
  AppData,
  CurrentExercise,
  CurrentSet,
  PerformedExercise,
  PerformedSet,
  PlannedExercise,
  Workout,
} from '../types';
import { formatNumber, parseNumber } from '../utils/format';
import { isBodyweightExercise } from './exercises';

/** Unterschiede unter diesem Wert in Prozent oder kg gelten als gleich. */
export const NOTICEABLE_CHANGE = 0.05;

export const getActivePlan = ({ plans, activePlanId }: AppData) =>
  plans.find(plan => plan.id === activePlanId) ?? plans[0];

export const findPlan = ({ plans }: AppData, planId: string) => plans.find(plan => plan.id === planId);

/** Position der Einheit, die nach dem letzten Training an der Reihe ist */
export function getNextUnitIndex(data: AppData): number {
  const units = getActivePlan(data)?.units ?? [];
  for (const workout of [...data.workouts].reverse()) {
    const index = units.findIndex(unit => unit.name === workout.unit);
    if (index >= 0) return (index + 1) % units.length;
  }
  return 0;
}

export const countSets = (exercises: { sets: PerformedSet[] | number }[]) =>
  exercises.reduce((sum, { sets }) => sum + (typeof sets === 'number' ? sets : sets.length), 0);

/** Geschätztes Gewicht für eine einzige Wiederholung, ohne Gewicht zählen die Wiederholungen. */
const estimateOneRepMax = ({ kg, reps }: PerformedSet) => (kg ? kg * (1 + reps / 30) : reps);

/** Kraftwert: der beste Satz einer Übung */
export const getStrength = (sets: PerformedSet[]) => Math.max(...sets.map(estimateOneRepMax));

export const getStrengthUnit = (exerciseName: string) =>
  isBodyweightExercise(exerciseName) ? 'Wdh.' : 'kg Kraftwert';

/** Was bei dieser Übung zuletzt geschafft wurde */
function getLastPerformance(workouts: Workout[], exerciseName: string): PerformedExercise | undefined {
  for (const workout of [...workouts].reverse()) {
    const exercise = workout.exercises.find(entry => entry.name === exerciseName);
    if (exercise) return exercise;
  }
  return undefined;
}

export const getLastSets = (workouts: Workout[], exerciseName: string) =>
  getLastPerformance(workouts, exerciseName)?.sets;

export const getLastWarmUpSets = (workouts: Workout[], exerciseName: string) =>
  getLastPerformance(workouts, exerciseName)?.warmUpSets;

/** Verlauf einer Übung als Punkte für das Diagramm */
export function getExerciseHistory(workouts: Workout[], exerciseName: string) {
  return workouts.flatMap(({ date, exercises }) =>
    exercises
      .filter(exercise => exercise.name === exerciseName)
      .map(({ sets }) => ({ date, value: getStrength(sets), details: formatSets(sets) })),
  );
}

/** Zum Beispiel „60 kg × 8, 8, 7“ oder „12, 10 Wdh.“ */
export function formatSets(sets: PerformedSet[]): string {
  const formatWeight = (kg: number) => (kg ? `${formatNumber(kg, 2)} kg × ` : '');
  const [firstSet] = sets;
  if (!firstSet) return '';
  if (sets.some(set => set.kg !== firstSet.kg)) {
    return sets.map(({ kg, reps }) => formatWeight(kg) + reps).join(', ');
  }
  const reps = sets.map(set => set.reps).join(', ');
  return firstSet.kg ? formatWeight(firstSet.kg) + reps : `${reps} Wdh.`;
}

/** Wer das Beenden vergisst, soll keine Dauer von einem ganzen Tag gespeichert bekommen. */
const MAX_DURATION_MINUTES = 6 * 60;

export function getDurationMinutes(startedAt: number | undefined, now: number): number | undefined {
  if (!startedAt) return undefined;
  const minutes = Math.max(1, Math.round((now - startedAt) / 60_000));
  return minutes <= MAX_DURATION_MINUTES ? minutes : undefined;
}

/** Offene Sätze, vorausgefüllt mit den letzten Werten */
function createSets(
  lastSets: PerformedSet[] | undefined,
  emptySet: Omit<CurrentSet, 'isDone'>,
  count: number,
) {
  return Array.from({ length: count }, (_, index): CurrentSet => {
    const { kg, reps } = lastSets?.[Math.min(index, lastSets.length - 1)] ?? emptySet;
    return { kg, reps, isDone: false };
  });
}

/** Alle Sätze einer Übung für ein neues Training, die Aufwärmsätze zuerst */
export function createCurrentSets(
  workouts: Workout[],
  exerciseName: string,
  count: number,
  warmUpCount = 0,
): CurrentSet[] {
  const emptySet = { kg: isBodyweightExercise(exerciseName) ? 0 : '', reps: '' };
  const warmUpSets = createSets(getLastWarmUpSets(workouts, exerciseName), emptySet, warmUpCount);
  return [
    ...warmUpSets.map(set => ({ ...set, isWarmUp: true })),
    ...createSets(getLastSets(workouts, exerciseName), emptySet, count),
  ];
}

export const createCurrentExercise = (
  workouts: Workout[],
  { name, sets, reps, warmUpSets }: PlannedExercise,
): CurrentExercise => ({
  name,
  targetReps: reps,
  sets: createCurrentSets(workouts, name, sets, warmUpSets),
});

/**
 * Abgehakte Sätze zum Speichern, Aufwärmsätze getrennt von Arbeitssätzen.
 * Übungen ohne Arbeitssatz fallen weg, weil es dort nichts zu vergleichen gibt.
 */
export function getPerformedExercises(exercises: CurrentExercise[]): PerformedExercise[] {
  return exercises.flatMap(({ name, sets }) => {
    const doneSets = sets.filter(set => set.isDone && parseNumber(set.reps));
    const toPerformedSet = ({ kg, reps }: CurrentSet) => ({ kg: parseNumber(kg), reps: parseNumber(reps) });
    const workingSets = doneSets.filter(set => !set.isWarmUp).map(toPerformedSet);
    const warmUpSets = doneSets.filter(set => set.isWarmUp).map(toPerformedSet);
    if (!workingSets.length) return [];
    return [{ name, sets: workingSets, ...(warmUpSets.length > 0 && { warmUpSets }) }];
  });
}

/** War beim letzten Mal jeder Satz am oberen Ende des Ziels, ist mehr Gewicht dran. */
export function shouldIncreaseWeight(targetReps: string, lastSets: PerformedSet[] | undefined): boolean {
  if (!lastSets?.[0]?.kg) return false;
  const [minReps = '', maxReps] = targetReps.split('–');
  const topReps = parseInt(maxReps || minReps);
  return lastSets.every(set => set.reps >= topReps);
}

/** Vergleicht jede Übung mit dem letzten Mal davor. change ist die Veränderung in Prozent. */
export function compareWithPrevious(workouts: Workout[], workout: Workout) {
  const earlierWorkouts = workouts.slice(0, workouts.indexOf(workout));
  return workout.exercises.map(({ name, sets, warmUpSets }) => {
    const previousSets = getLastSets(earlierWorkouts, name);
    const change = previousSets ? (getStrength(sets) / getStrength(previousSets) - 1) * 100 : null;
    return { name, sets, warmUpSets, previousSets, change };
  });
}
