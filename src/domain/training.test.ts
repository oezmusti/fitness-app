import { expect, test } from 'vitest';
import type { AppData, Workout } from '../types';
import { createEmptyData } from './initialData';
import {
  formatSets,
  getDurationMinutes,
  getLastSets,
  getNextUnitIndex,
  getPlanWeek,
  shouldIncreaseWeight,
} from './training';

const createWorkout = (unit: string, kg: number): Workout => ({
  id: `${unit}-${kg}`,
  date: '2026-01-01',
  unit,
  exercises: [{ name: 'Bankdrücken', sets: [{ kg, reps: 10 }] }],
});

const getDoneUnits = (data: AppData, date: string) => getPlanWeek(data, date).unitWorkouts.map(Boolean);

test('schlägt nach Push die Einheit Pull vor', () => {
  const data = createEmptyData();
  expect(getNextUnitIndex(data)).toBe(0);
  expect(getNextUnitIndex({ ...data, workouts: [createWorkout('Push', 50)] }, '2026-01-01')).toBe(1);
});

test('beginnt den Plan jeden Montag von vorne', () => {
  const data = { ...createEmptyData(), workouts: [createWorkout('Pull', 50)] };
  // Das Training war am Donnerstag, der 4. Januar 2026 ist ein Sonntag.
  expect(getDoneUnits(data, '2026-01-04')).toEqual([false, true, false]);
  expect(getNextUnitIndex(data, '2026-01-04')).toBe(0);
  expect(getDoneUnits(data, '2026-01-05')).toEqual([false, false, false]);
});

test('zeigt in einer früheren Woche auch Trainings außerhalb des Plans', () => {
  const pull = createWorkout('Pull', 50);
  const arms = createWorkout('Arme', 20);
  const nextWeek = { ...createWorkout('Push', 50), date: '2026-01-05' };
  const data = { ...createEmptyData(), workouts: [pull, arms, nextWeek] };
  expect(getPlanWeek(data, '2025-12-29')).toEqual({
    unitWorkouts: [undefined, pull, undefined],
    otherWorkouts: [arms],
  });
});

test('schlägt nichts mehr vor, wenn die Woche geschafft ist', () => {
  const data = createEmptyData();
  const units = data.plans[0]?.units ?? [];
  const workouts = units.map(unit => createWorkout(unit.name, 50));
  expect(getNextUnitIndex({ ...data, workouts }, '2026-01-04')).toBe(-1);
});

test('zählt ein Training nur für eine von zwei gleichnamigen Einheiten', () => {
  const unit = { name: 'Push', exercises: [] };
  const data = {
    ...createEmptyData(),
    plans: [{ id: 'p', name: 'Plan', units: [unit, unit] }],
    workouts: [createWorkout('Push', 50)],
  };
  expect(getDoneUnits(data, '2026-01-04')).toEqual([true, false]);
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
