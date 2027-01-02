/* Übungen, Muskeln und Vorlagen für Einheiten */
import { exercises, unitTemplates } from '../data/exercises';
import type { Exercise, Muscle, PlannedExercise, TrainingUnit } from '../types';

/** Belastung eines Muskels, so steht sie auch in data/exercises.ts */
export const TRAINED_DIRECTLY = 1;
export const SUPPORTING = 0.5;

export const MUSCLE_GROUPS = {
  Brust: ['Brust'],
  Rücken: ['Rücken', 'Unterer Rücken', 'Nacken'],
  Schultern: ['Vordere Schulter', 'Seitliche Schulter', 'Hintere Schulter'],
  Arme: ['Bizeps', 'Trizeps', 'Unterarme'],
  Beine: ['Beine vorn', 'Beine hinten', 'Po', 'Innenschenkel', 'Waden'],
  Bauch: ['Bauch', 'Seitlicher Bauch'],
} satisfies Record<string, Muscle[]>;

export type MuscleGroup = keyof typeof MUSCLE_GROUPS;

/** Diese Übung wird im Gym für einen Platz vorgeschlagen, sonst die erste passende. */
const PREFERRED_GYM_EXERCISES: Record<string, string> = {
  'Brust drücken': 'Bankdrücken',
  'Beine vorn Zusatz': 'Beinstrecker',
};

const BODYWEIGHT_PATTERN =
  /Liegestütze|Dips|Klimmzüge|Plank|Dead Bug|Reverse Crunch|Handtuch|Einbeiniges Waden|Superman|Rückenstrecker|Umgekehrtes Rudern|Knieheben|Beinheben|Crunch am Boden|Fahrrad|Russian|Glute Bridge/;

const DEFAULT_VOLUME = { sets: 3, reps: '8–12' };

const exercisesByName = new Map(exercises.map(exercise => [exercise.name, exercise]));

let ownExercisesByName = new Map<string, Exercise>();

/** Macht eigene Übungen überall auffindbar. Das ruft stores/appData.ts bei jeder Änderung auf. */
export function registerOwnExercises(ownExercises: Exercise[] = []) {
  ownExercisesByName = new Map(ownExercises.map(exercise => [exercise.name, exercise]));
}

export const isOwnExercise = (name: string) => ownExercisesByName.has(name);

/** Eigene Übungen gehen vor, falls eine spätere Version eine mit gleichem Namen mitbringt. */
export const findExercise = (name: string): Exercise | undefined =>
  ownExercisesByName.get(name) ?? exercisesByName.get(name);

/** Eigene Übungen und alle aus der App, jeder Name nur einmal */
export function getAllExercises(ownExercises: Exercise[] = []): Exercise[] {
  const ownNames = new Set(ownExercises.map(exercise => exercise.name));
  return [...ownExercises, ...exercises.filter(exercise => !ownNames.has(exercise.name))];
}

export function isBodyweightExercise(name: string): boolean {
  const isMarked = findExercise(name)?.isBodyweight;
  return isMarked ?? (!isOwnExercise(name) && BODYWEIGHT_PATTERN.test(name));
}

/** Muskeln einer Übung mit ihrer Belastung, der wichtigste zuerst */
export const getMuscleLoads = (exerciseName: string) =>
  Object.entries(findExercise(exerciseName)?.muscles ?? {}) as [Muscle, number][];

/** Der erste Muskel einer Übung bestimmt, in welcher Gruppe sie steht. */
export const getMainMuscle = (exercise: Exercise) => Object.keys(exercise.muscles)[0] as Muscle;

function findExerciseForSlot(slot: string, isAtHome: boolean): Exercise | undefined {
  const excludedLocation = isAtHome ? 'gym' : 'home';
  const preferredExercise = isAtHome ? undefined : findExercise(PREFERRED_GYM_EXERCISES[slot] ?? '');
  return (
    preferredExercise ??
    exercises.find(exercise => exercise.slot === slot && exercise.location !== excludedLocation)
  );
}

/** Macht aus einer Vorlage eine Einheit mit konkreten Übungen. */
export function createUnit(templateName: string, isAtHome = false): TrainingUnit {
  const template = unitTemplates[templateName] ?? [];
  return {
    name: templateName,
    exercises: template.flatMap(({ slot, sets, reps }) => {
      const exercise = findExerciseForSlot(slot, isAtHome);
      return exercise ? [{ name: exercise.name, sets, reps }] : [];
    }),
  };
}

/** Plant eine Übung mit üblichen Sätzen und Wiederholungen, abgeleitet aus den Vorlagen. */
export function planExercise(name: string): PlannedExercise {
  const slot = findExercise(name)?.slot;
  const template = Object.values(unitTemplates)
    .flat()
    .find(entry => entry.slot === slot);
  const { sets, reps } = template ?? DEFAULT_VOLUME;
  return { name, sets, reps };
}
