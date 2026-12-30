import { expect, test } from 'vitest';
import type { Profile } from '../types';
import { calculateNeeds, getProfileError, replaceStartWeight } from './body';
import { createEmptyData } from './initialData';

const profile: Profile = {
  heightCm: 170,
  startKg: 70,
  startDate: '2026-01-01',
  sex: 'm',
  birthYear: new Date().getFullYear() - 30,
  activity: 'b',
  target: 'halt',
};

test('berechnet den Bedarf nach Mifflin-St. Jeor', () => {
  // 10 × 70 + 6,25 × 170 − 5 × 30 + 5 = 1617,5
  expect(calculateNeeds({ ...createEmptyData(), profile })).toMatchObject({
    status: 'calculated',
    needs: { basalRate: 1617.5, kcal: 2220, protein: 110 },
  });
});

test('geht beim Abnehmen nie unter den Grundumsatz', () => {
  const result = calculateNeeds({
    ...createEmptyData(),
    profile: { ...profile, activity: 'a', target: 'ab', startKg: 90 },
  });
  expect(result.status === 'calculated' && result.needs.kcal >= result.needs.basalRate - 5).toBe(true);
});

test('rechnet erst mit vollständigem Profil und ab 18 Jahren', () => {
  const calculate = (change: Partial<Profile>) =>
    calculateNeeds({ ...createEmptyData(), profile: { ...profile, ...change } }).status;
  expect(calculate({ sex: '' })).toBe('incomplete');
  expect(calculate({ birthYear: new Date().getFullYear() - 16 })).toBe('minor');
});

test('ein neues Startgewicht ersetzt nur den alten Startpunkt', () => {
  const weights = [
    { date: '2026-01-01', kg: 70 },
    { date: '2026-02-01', kg: 69 },
  ];
  expect(replaceStartWeight(weights, profile, { ...profile, startKg: 71 })).toEqual([
    { date: '2026-01-01', kg: 71 },
    { date: '2026-02-01', kg: 69 },
  ]);
});

test('meldet unmögliche Angaben', () => {
  expect(getProfileError(profile, '2026-06-01')).toBeNull();
  expect(getProfileError({ ...profile, heightCm: 17 }, '2026-06-01')).toContain('Größe');
  expect(getProfileError({ ...profile, startDate: '2026-07-01' }, '2026-06-01')).toContain('Zukunft');
});
