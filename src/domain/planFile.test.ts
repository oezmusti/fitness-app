import { expect, test } from 'vitest';
import type { TrainingPlan } from '../types';
import { createUnit } from './exercises';
import { createPlanFileContent, createPlanFileName, parsePlanFile } from './planFile';

const plan: TrainingPlan = {
  id: 'original',
  name: 'Drücken & Übung',
  units: [
    createUnit('Push'),
    createUnit('Ganzkörper', true),
    { name: 'Beine', exercises: [{ name: 'Kniebeuge', sets: 3, reps: '8–12', warmUpSets: 1 }] },
  ],
};

test('ein weitergegebener Plan kommt vollständig an und bekommt eine eigene id', () => {
  const { plan: importedPlan, newExercises } = parsePlanFile(createPlanFileContent(plan));
  expect(importedPlan).toEqual({ ...plan, id: expect.any(String) });
  expect(importedPlan.id).not.toBe(plan.id);
  expect(newExercises).toEqual([]);
});

test('die Datei enthält nur den Plan', () => {
  const content = JSON.parse(createPlanFileContent(plan));
  expect(Object.keys(content)).toEqual(['type', 'version', 'name', 'units']);
  expect(Object.keys(content.units[0].exercises[0])).toEqual(['name', 'sets', 'reps']);
});

test('der Dateiname enthält keine Sonderzeichen', () => {
  expect(createPlanFileName(plan)).toBe('boost-plan-druecken-uebung');
  expect(createPlanFileName({ ...plan, name: 'Göğüs' })).toBe('boost-plan-goegues');
  expect(createPlanFileName({ ...plan, name: '💪' })).toBe('boost-plan');
});

const changeContent = (change: object) =>
  JSON.stringify({ ...JSON.parse(createPlanFileContent(plan)), ...change });
const withExercise = (exercise: object) =>
  changeContent({
    units: [{ name: 'A', exercises: [{ name: 'Bankdrücken', sets: 3, reps: '8', ...exercise }] }],
  });

test.each([
  ['kein JSON', 'Hallo', 'keine gültige Plan-Datei'],
  ['leeres JSON', 'null', 'keine gültige Plan-Datei'],
  ['fremde Datei', '{"a":1}', 'keine gültige Plan-Datei'],
  ['Backup', '{"v":1,"plans":[]}', 'ein Backup'],
  ['neuere Version', changeContent({ version: 2 }), 'neueren Version'],
  ['ohne Einheiten', changeContent({ units: undefined }), 'keine gültige Plan-Datei'],
  ['falsche Sätze', withExercise({ sets: 'viele' }), 'keine gültige Plan-Datei'],
  ['unbekannte Übung', withExercise({ name: 'Fliegen lernen' }), '„Fliegen lernen“'],
])('lehnt ab: %s', (_, content, message) => {
  expect(() => parsePlanFile(content)).toThrow(message);
});
