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
import { addDays, firstDayOfWeek, today } from '../utils/dates';
import { formatNumber, parseNumber, pluralize } from '../utils/format';
import {
  createIntervals,
  formatIntervals,
  getPerformedIntervals,
  isCardio,
  sumCardioMinutes,
  sumMinutes,
} from './cardio';
import { isBodyweightExercise } from './exercises';

/** Unterschiede unter diesem Wert in Prozent oder kg gelten als gleich. */
export const NOTICEABLE_CHANGE = 0.05;

export const getActivePlan = ({ plans, activePlanId }: AppData) =>
  plans.find(plan => plan.id === activePlanId) ?? plans[0];

export const findPlan = ({ plans }: AppData, planId: string) => plans.find(plan => plan.id === planId);

/**
 * Der aktive Plan in der Woche, in der date liegt. Montags beginnt er von vorne.
 * unitWorkouts enthält zu jeder Einheit ihr Training, undefined heißt: nicht trainiert.
 * Gibt es einen Namen mehrmals im Plan, braucht jede dieser Einheiten ein eigenes Training.
 */
export function getPlanWeek(data: AppData, date = today()) {
  const monday = firstDayOfWeek(date);
  const sunday = addDays(monday, 6);
  const otherWorkouts = data.workouts.filter(workout => workout.date >= monday && workout.date <= sunday);
  const unitWorkouts = (getActivePlan(data)?.units ?? []).map(({ name }): Workout | undefined => {
    const index = otherWorkouts.findIndex(workout => workout.unit === name);
    return index < 0 ? undefined : otherWorkouts.splice(index, 1)[0];
  });
  return { unitWorkouts, otherWorkouts };
}

/** Position der ersten Einheit, die in dieser Woche noch offen ist, oder -1 */
export const getNextUnitIndex = (data: AppData, date = today()) =>
  getPlanWeek(data, date).unitWorkouts.indexOf(undefined);

/** Umfang einer Einheit oder eines Trainings, zum Beispiel „5 Übungen · 14 Sätze · 20 Min. Kardio“ */
export function formatVolume(exercises: (PlannedExercise | PerformedExercise)[]): string {
  let setCount = 0;
  let minutes = 0;
  for (const exercise of exercises) {
    if ('reps' in exercise) {
      if (isCardio(exercise.name)) minutes += parseNumber(exercise.reps);
      else setCount += exercise.sets;
    } else {
      setCount += exercise.sets.length;
      minutes += sumCardioMinutes([exercise]);
    }
  }
  return [
    pluralize(exercises.length, 'Übung', 'Übungen'),
    setCount > 0 && pluralize(setCount, 'Satz', 'Sätze'),
    minutes > 0 && `${formatNumber(minutes)} Min. Kardio`,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Ziel einer geplanten Übung, zum Beispiel „3 × 8–12“ oder „20 Min.“ */
export const formatTarget = ({ name, sets, reps }: PlannedExercise) =>
  isCardio(name) ? `${reps} Min.` : `${sets} × ${reps}`;

/** Geschätztes Gewicht für eine einzige Wiederholung, ohne Gewicht zählen die Wiederholungen. */
const estimateOneRepMax = ({ kg, reps }: PerformedSet) => (kg ? kg * (1 + reps / 30) : reps);

/** Kraftwert: der beste Satz einer Übung */
export const getStrength = (sets: PerformedSet[]) => Math.max(...sets.map(estimateOneRepMax));

/** Einheit der Werte aus getExerciseHistory */
export function getHistoryUnit(exerciseName: string): string {
  if (isCardio(exerciseName)) return 'Minuten';
  return isBodyweightExercise(exerciseName) ? 'Wdh.' : 'kg Kraftwert';
}

/** Was bei dieser Übung zuletzt geschafft wurde */
export function getLastPerformance(workouts: Workout[], exerciseName: string): PerformedExercise | undefined {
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

/** Verlauf einer Übung als Punkte für das Diagramm: der Kraftwert, bei Kardio die Minuten */
export function getExerciseHistory(workouts: Workout[], exerciseName: string) {
  return workouts.flatMap(({ date, exercises }) =>
    exercises
      .filter(exercise => exercise.name === exerciseName)
      .map(exercise => ({
        date,
        value: exercise.intervals ? sumMinutes(exercise.intervals) : getStrength(exercise.sets),
        details: formatPerformance(exercise),
      })),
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

/** Was bei einer Übung geschafft wurde, egal ob Kraft oder Kardio */
export const formatPerformance = ({ sets, intervals }: PerformedExercise) =>
  intervals ? formatIntervals(intervals) : formatSets(sets);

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

export function createCurrentExercise(
  workouts: Workout[],
  { name, sets, reps, warmUpSets }: PlannedExercise,
): CurrentExercise {
  if (isCardio(name)) {
    const lastIntervals = getLastPerformance(workouts, name)?.intervals;
    return { name, targetReps: reps, sets: [], intervals: createIntervals(lastIntervals, reps) };
  }
  return { name, targetReps: reps, sets: createCurrentSets(workouts, name, sets, warmUpSets) };
}

/**
 * Abgehakte Sätze zum Speichern, Aufwärmsätze getrennt von Arbeitssätzen.
 * Übungen ohne Arbeitssatz fallen weg, weil es dort nichts zu vergleichen gibt.
 */
export function getPerformedExercises(exercises: CurrentExercise[]): PerformedExercise[] {
  return exercises.flatMap(({ name, sets, intervals }): PerformedExercise[] => {
    if (intervals) {
      const performedIntervals = getPerformedIntervals(intervals);
      return performedIntervals.length ? [{ name, sets: [], intervals: performedIntervals }] : [];
    }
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

/**
 * Vergleicht jede Übung mit dem letzten Mal davor. change ist die Veränderung in Prozent.
 * Kardio bekommt keine: Weniger Minuten können auch heißen, dass man schneller war.
 */
export function compareWithPrevious(workouts: Workout[], workout: Workout) {
  const earlierWorkouts = workouts.slice(0, workouts.indexOf(workout));
  return workout.exercises.map(exercise => {
    const previous = getLastPerformance(earlierWorkouts, exercise.name);
    const change =
      previous && !exercise.intervals
        ? (getStrength(exercise.sets) / getStrength(previous.sets) - 1) * 100
        : null;
    return { exercise, previous, change };
  });
}
