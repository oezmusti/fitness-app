/* Eigene Übungen anlegen, umbenennen und löschen */
import { exercises } from '../data/exercises';
import type { AppData, Equipment, Exercise, Muscle } from '../types';
import { getMainMuscle, SUPPORTING, TRAINED_DIRECTLY } from './exercises';

export const MAX_EXERCISE_NAME_LENGTH = 60;
export const MAX_NOTE_LENGTH = 500;

export interface OwnExerciseInput {
  name: string;
  mainMuscle: Muscle | 'Kardio';
  supportingMuscles: Muscle[];
  /** none: nur mit dem eigenen Körpergewicht */
  equipment: Equipment | 'none';
  isGymOnly: boolean;
  note: string;
}

/** Der Platz bestimmt passenden Ersatz und übliche Sätze. Er kommt von einer Übung für denselben Muskel. */
const findSlot = (muscle: Muscle): string =>
  exercises.find(exercise => !exercise.cardioFields && getMainMuscle(exercise) === muscle)?.slot ?? muscle;

export function createOwnExercise(input: OwnExerciseInput): Exercise {
  const { name, mainMuscle, supportingMuscles, equipment, isGymOnly, note } = input;
  const base = {
    name,
    location: isGymOnly ? ('gym' as const) : ('both' as const),
    equipment: equipment === 'none' ? ('free' as const) : equipment,
    instructions: note.trim(),
    hint: '',
  };
  if (mainMuscle === 'Kardio') {
    return { ...base, slot: 'Kardio', muscles: {}, cardioFields: ['minutes', 'distance', 'level'] };
  }
  const supporting = supportingMuscles.filter(muscle => muscle !== mainMuscle);
  return {
    ...base,
    slot: findSlot(mainMuscle),
    muscles: {
      [mainMuscle]: TRAINED_DIRECTLY,
      ...Object.fromEntries(supporting.map(muscle => [muscle, SUPPORTING])),
    },
    ...(equipment === 'none' && { isBodyweight: true }),
  };
}

/** Alle Stellen, an denen eine Übung mit ihrem Namen steht */
const getNamedExercises = ({ plans, workouts, currentWorkout }: AppData): { name: string }[] => [
  ...plans.flatMap(plan => plan.units.flatMap(unit => unit.exercises)),
  ...workouts.flatMap(workout => workout.exercises),
  ...(currentWorkout?.exercises ?? []),
];

/** Speichert eine eigene Übung. Ein neuer Name gilt auch in Plänen und im Verlauf. Verändert data direkt. */
export function saveOwnExercise(data: AppData, exercise: Exercise, previousName?: string): void {
  const ownExercises = data.ownExercises ?? [];
  const index = ownExercises.findIndex(({ name }) => name === previousName);
  if (index < 0) {
    data.ownExercises = [...ownExercises, exercise];
    return;
  }
  ownExercises[index] = exercise;
  for (const entry of getNamedExercises(data)) {
    if (entry.name === previousName) entry.name = exercise.name;
  }
}

/** Entfernt eine eigene Übung auch aus den Plänen. Gemachte Trainings bleiben. Verändert data direkt. */
export function deleteOwnExercise(data: AppData, name: string): void {
  data.ownExercises = data.ownExercises?.filter(exercise => exercise.name !== name);
  for (const unit of data.plans.flatMap(plan => plan.units)) {
    unit.exercises = unit.exercises.filter(exercise => exercise.name !== name);
  }
}
