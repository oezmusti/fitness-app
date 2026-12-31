import { expect, test } from 'vitest';
import { createEmptyData } from '../domain/initialData';
import { fromStorageFormat, toStorageFormat } from './storageFormat';

/** Erfundener Stand, wie ihn Version 1.6 gespeichert hat. So sehen auch alte Backups aus. */
const STORED_BY_OLD_VERSION = {
  v: 1,
  plans: [
    {
      id: 'p1',
      name: 'Plan',
      units: [
        {
          name: 'Push',
          ex: [
            ['Bankdrücken', 4, '6–10'],
            ['Kniebeuge', 3, '8', 1],
          ],
        },
      ],
    },
  ],
  active: 'p1',
  log: [
    { id: 'a', d: '2026-12-01', unit: 'Push', rating: 'good', ex: [{ n: 'Bankdrücken', sets: [[50, 8]] }] },
  ],
  cur: { unit: 'Push', ex: [{ n: 'Bankdrücken', rep: '6–10', sets: [{ kg: '52,5', r: '', ok: false }] }] },
  food: [{ id: 'b', d: '2026-12-01', meal: 'Mittag', n: 'Reis', g: 100, kcal: 130, p: 3, kh: 28, f: 0 }],
  own: [{ n: 'Riegel', g: 100, kcal: 400, p: 30, kh: 40, f: 10, def: 50, code: '123' }],
  w: [{ d: '2026-12-01', kg: 70 }],
  body: { cm: 170, kg: 70, d: '2026-12-01', sex: 'x', by: 1990, act: 'b', ziel: 'halt' },
  goal: { kcal: 2000, p: 140, auto: true },
  goalset: true,
  sug: { d: '2026-12-01', r: { Mittag: 'M1' } },
  bk: '2026-12-01',
  futureField: { anything: [1, 2] },
};

test('alte Einträge haben im Code lesbare Namen', () => {
  const data = fromStorageFormat(STORED_BY_OLD_VERSION);
  expect(data?.workouts[0]?.exercises[0]).toEqual({ name: 'Bankdrücken', sets: [{ kg: 50, reps: 8 }] });
  expect(data?.plans[0]?.units[0]?.exercises[0]).toEqual({ name: 'Bankdrücken', sets: 4, reps: '6–10' });
  expect(data?.foodLog[0]).toMatchObject({ name: 'Reis', protein: 3, carbs: 28, date: '2026-12-01' });
  expect(data?.profile).toMatchObject({ heightCm: 170, startKg: 70, birthYear: 1990 });
});

test('Laden und Speichern verändert die Einträge nicht', () => {
  const data = fromStorageFormat(STORED_BY_OLD_VERSION);
  expect(data && toStorageFormat(data)).toEqual(STORED_BY_OLD_VERSION);
});

test('der leere Startzustand lässt sich speichern und laden', () => {
  const data = createEmptyData();
  expect(fromStorageFormat(toStorageFormat(data))).toEqual(data);
});

test.each([null, 'Text', {}, { ...STORED_BY_OLD_VERSION, plans: [] }, { ...STORED_BY_OLD_VERSION, v: 2 }])(
  'fremde Dateien werden abgelehnt (%#)',
  content => expect(fromStorageFormat(content)).toBeNull(),
);
