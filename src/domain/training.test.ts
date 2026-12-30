import { expect, test } from 'vitest';
import type { Workout } from '../types';
import { createEmptyData } from './initialData';
import {
  formatSets,
  getDurationMinutes,
  getLastSets,
  getNextUnitIndex,
  shouldIncreaseWeight,
} from './training';

const createWorkout = (unit: string, kg: number): Workout => ({
  id: `${unit}-${kg}`,
  date: '2026-01-01',
  unit,
  exercises: [{ name: 'Bankdrücken', sets: [{ kg, reps: 10 }] }],
});

test('schlägt nach Push die Einheit Pull vor', () => {
  const data = createEmptyData();
  expect(getNextUnitIndex(data)).toBe(0);
  expect(getNextUnitIndex({ ...data, workouts: [createWorkout('Push', 50)] })).toBe(1);
});

test('findet die Werte vom letzten Mal', () => {
  const workouts = [createWorkout('Push', 50), createWorkout('Push', 52.5)];
  expect(getLastSets(workouts, 'Bankdrücken')).toEqual([{ kg: 52.5, reps: 10 }]);
  expect(getLastSets(workouts, 'Kniebeuge')).toBeUndefined();
});

test('fasst Sätze mit gleichem Gewicht zusammen', () => {
  const sets = [
    { kg: 52.5, reps: 10 },
    { kg: 52.5, reps: 9 },
  ];
  expect(formatSets(sets)).toBe('52,5 kg × 10, 9');
});

test('empfiehlt mehr Gewicht, wenn alle Sätze das obere Ziel erreichen', () => {
  expect(shouldIncreaseWeight('6–10', [{ kg: 50, reps: 10 }])).toBe(true);
  expect(shouldIncreaseWeight('6–10', [{ kg: 50, reps: 9 }])).toBe(false);
});

test('berechnet die Trainingsdauer und verwirft vergessene Trainings', () => {
  const minute = 60_000;
  expect(getDurationMinutes(minute, 63 * minute)).toBe(62);
  expect(getDurationMinutes(minute, 20 * 60 * minute)).toBeUndefined();
  expect(getDurationMinutes(undefined, minute)).toBeUndefined();
});
