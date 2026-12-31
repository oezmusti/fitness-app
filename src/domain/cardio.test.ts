import { expect, test } from 'vitest';
import { exercises } from '../data/exercises';
import { fromStorageFormat, toStorageFormat } from '../storage/storageFormat';
import type { CurrentExercise, Workout } from '../types';
import { formatIntervals } from './cardio';
import { createUnit, planExercise } from './exercises';
import { createEmptyData } from './initialData';
import { compareStrengths, getSetsPerMuscle } from './monthlyReport';
import {
  compareWithPrevious,
  createCurrentExercise,
  formatVolume,
  getExerciseHistory,
  getPerformedExercises,
} from './training';

const treadmill: CurrentExercise = {
  name: 'Laufband',
  targetReps: '20',
  sets: [],
  intervals: [
    { minutes: '5', speed: '6', incline: '', isDone: true },
    { minutes: 20, speed: '10,5', incline: '1', isDone: true },
    { minutes: 10, speed: 8, isDone: false },
  ],
};
const workout: Workout = {
  id: 'a',
  date: '2026-01-01',
  unit: 'Kardio',
  exercises: getPerformedExercises([treadmill]),
};

test('speichert nur abgehakte Abschnitte und lässt leere Felder weg', () => {
  expect(workout.exercises).toEqual([
    {
      name: 'Laufband',
      sets: [],
      intervals: [
        { minutes: 5, speed: 6 },
        { minutes: 20, speed: 10.5, incline: 1 },
      ],
    },
  ]);
  const withoutMinutes = { ...treadmill, intervals: [{ minutes: '', speed: 10, isDone: true }] };
  expect(getPerformedExercises([withoutMinutes])).toEqual([]);
});

test('Tempo und Steigung überstehen Speichern und Laden', () => {
  const data = {
    ...createEmptyData(),
    workouts: [workout],
    currentWorkout: { unit: 'Kardio', exercises: [treadmill] },
  };
  expect(fromStorageFormat(JSON.parse(JSON.stringify(toStorageFormat(data))))).toEqual(data);
});

test('füllt das nächste Training mit den letzten Werten, sonst mit dem Ziel', () => {
  const planned = planExercise('Laufband');
  expect(createCurrentExercise([], planned)).toEqual({
    name: 'Laufband',
    targetReps: '20',
    sets: [],
    intervals: [{ minutes: '20', isDone: false }],
  });
  expect(createCurrentExercise([workout], planned).intervals).toEqual([
    { minutes: 5, speed: 6, isDone: false },
    { minutes: 20, speed: 10.5, incline: 1, isDone: false },
  ]);
});

test('zeigt die Werte lesbar an', () => {
  expect(formatIntervals(workout.exercises[0]?.intervals ?? [])).toBe(
    '5 Min. · 6 km/h, 20 Min. · 10,5 km/h · 1 % Steigung',
  );
  expect(formatVolume(workout.exercises)).toBe('1 Übung · 25 Min. Kardio');
  expect(formatVolume(createUnit('Kardio').exercises)).toBe('1 Übung · 20 Min. Kardio');
});

test('zählt nicht als Kraft, der Verlauf zeigt die Minuten', () => {
  expect(getSetsPerMuscle([workout])).toEqual([]);
  expect(compareStrengths([workout], [workout])).toEqual([]);
  expect(compareWithPrevious([workout, { ...workout }], workout)[0]?.change).toBeNull();
  expect(getExerciseHistory([workout], 'Laufband')[0]?.value).toBe(25);
});

test('jede Kardio-Übung beginnt mit der Dauer und passt in eine Zeile', () => {
  for (const { cardioFields } of exercises) {
    if (!cardioFields) continue;
    expect(cardioFields[0]).toBe('minutes');
    expect(cardioFields.length).toBeLessThanOrEqual(3);
  }
});
