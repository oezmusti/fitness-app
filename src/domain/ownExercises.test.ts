import { afterEach, expect, test } from 'vitest';
import { fromStorageFormat, toStorageFormat } from '../storage/storageFormat';
import type { AppData, TrainingPlan } from '../types';
import { isCardio } from './cardio';
import { findExercise, getAllExercises, isBodyweightExercise, registerOwnExercises } from './exercises';
import { createEmptyData } from './initialData';
import { createOwnExercise, deleteOwnExercise, type OwnExerciseInput, saveOwnExercise } from './ownExercises';
import { createPlanFileContent, parsePlanFile } from './planFile';

const input: OwnExerciseInput = {
  name: 'Mein Curl',
  mainMuscle: 'Bizeps',
  supportingMuscles: ['Unterarme', 'Bizeps'],
  equipment: 'cable',
  isGymOnly: true,
  note: ' Langsam ',
};
const exercise = createOwnExercise(input);
const plan: TrainingPlan = {
  id: 'x',
  name: 'Arme',
  units: [{ name: 'A', exercises: [{ name: 'Mein Curl', sets: 3, reps: '8–12' }] }],
};

function createData(): AppData {
  return {
    ...createEmptyData(),
    plans: structuredClone([plan]),
    workouts: [
      {
        id: 'a',
        date: '2026-01-01',
        unit: 'A',
        exercises: [{ name: 'Mein Curl', sets: [{ kg: 10, reps: 8 }] }],
      },
    ],
    ownExercises: [exercise],
  };
}

afterEach(() => registerOwnExercises());

test('der Hauptmuskel steht vorn und zählt voll', () => {
  expect(Object.entries(exercise.muscles)).toEqual([
    ['Bizeps', 1],
    ['Unterarme', 0.5],
  ]);
  expect(exercise).toMatchObject({ slot: 'Bizeps', location: 'gym', instructions: 'Langsam' });
});

test('eigene Übungen werden überall gefunden', () => {
  const cardio = createOwnExercise({ ...input, name: 'Boxen', mainMuscle: 'Kardio' });
  const bodyweight = createOwnExercise({ ...input, name: 'Hängen', equipment: 'none' });
  const weighted = createOwnExercise({ ...input, name: 'Dips mit Gürtel' });
  registerOwnExercises([exercise, cardio, bodyweight, weighted]);
  expect(findExercise('Mein Curl')).toBe(exercise);
  expect(isCardio('Boxen')).toBe(true);
  expect(isBodyweightExercise('Hängen')).toBe(true);
  expect(isBodyweightExercise('Dips mit Gürtel')).toBe(false);
});

test('bei gleichem Namen gilt die eigene Übung', () => {
  const own = createOwnExercise({ ...input, name: 'Bankdrücken' });
  expect(getAllExercises([own]).filter(({ name }) => name === 'Bankdrücken')).toEqual([own]);
});

test('ein neuer Name gilt auch in Plänen und im Verlauf', () => {
  const data = createData();
  saveOwnExercise(data, { ...exercise, name: 'Neuer Curl' }, 'Mein Curl');
  expect(data.ownExercises).toEqual([{ ...exercise, name: 'Neuer Curl' }]);
  expect(data.plans[0]?.units[0]?.exercises[0]?.name).toBe('Neuer Curl');
  expect(data.workouts[0]?.exercises[0]?.name).toBe('Neuer Curl');
});

test('Löschen entfernt die Übung aus Plänen, aber nicht aus Trainings', () => {
  const data = createData();
  deleteOwnExercise(data, 'Mein Curl');
  expect(data.ownExercises).toEqual([]);
  expect(data.plans[0]?.units[0]?.exercises).toEqual([]);
  expect(data.workouts[0]?.exercises).toHaveLength(1);
});

test('eigene Übungen bleiben beim Speichern und Laden erhalten', () => {
  const data = createData();
  expect(fromStorageFormat(JSON.parse(JSON.stringify(toStorageFormat(data))))).toEqual(data);
});

test('ein geteilter Plan bringt eigene Übungen mit', () => {
  registerOwnExercises([exercise]);
  const content = createPlanFileContent(plan);
  expect(parsePlanFile(content).newExercises).toEqual([]);
  registerOwnExercises();
  expect(parsePlanFile(content).newExercises).toEqual([exercise]);
});

test('ungültige Muskeln in einer Plan-Datei werden abgelehnt', () => {
  registerOwnExercises([{ ...exercise, muscles: { Flügel: 1 } as object }]);
  expect(() => parsePlanFile(createPlanFileContent(plan))).toThrow('keine gültige Plan-Datei');
});
