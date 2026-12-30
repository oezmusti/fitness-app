import { expect, test } from 'vitest';
import type { CurrentExercise, Workout } from '../types';
import { getSetsPerMuscle } from './monthlyReport';
import { createCurrentExercise, getExerciseHistory, getLastSets, getPerformedExercises } from './training';

const currentExercise: CurrentExercise = {
  name: 'Bankdrücken',
  targetReps: '6–10',
  sets: [
    { kg: '100', reps: '10', isDone: true, isWarmUp: true },
    { kg: '50', reps: '8', isDone: true },
    { kg: '50', reps: '7', isDone: false },
  ],
};
const workout: Workout = {
  id: 'a',
  date: '2026-01-01',
  unit: 'Push',
  exercises: getPerformedExercises([currentExercise]),
};

test('Aufwärmsätze werden getrennt gespeichert', () => {
  expect(workout.exercises).toEqual([
    { name: 'Bankdrücken', sets: [{ kg: 50, reps: 8 }], warmUpSets: [{ kg: 100, reps: 10 }] },
  ]);
});

test('Aufwärmsätze zählen in keiner Auswertung', () => {
  const workoutWithoutWarmUp = {
    ...workout,
    exercises: workout.exercises.map(({ name, sets }) => ({ name, sets })),
  };
  expect(getLastSets([workout], 'Bankdrücken')).toEqual([{ kg: 50, reps: 8 }]);
  expect(getExerciseHistory([workout], 'Bankdrücken')).toEqual(
    getExerciseHistory([workoutWithoutWarmUp], 'Bankdrücken'),
  );
  expect(getSetsPerMuscle([workout])).toEqual(getSetsPerMuscle([workoutWithoutWarmUp]));
});

test('nur aufgewärmt ist noch keine trainierte Übung', () => {
  const onlyWarmUp = { ...currentExercise, sets: currentExercise.sets.slice(0, 1) };
  expect(getPerformedExercises([onlyWarmUp])).toEqual([]);
});

test('ein geplanter Aufwärmsatz steht vorn und übernimmt die letzten Werte', () => {
  const plannedExercise = { name: 'Bankdrücken', sets: 1, reps: '6–10', warmUpSets: 1 };
  expect(createCurrentExercise([workout], plannedExercise).sets).toEqual([
    { kg: 100, reps: 10, isDone: false, isWarmUp: true },
    { kg: 50, reps: 8, isDone: false },
  ]);
});
