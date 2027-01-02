import { expect, test } from 'vitest';
import { createUnit } from '../domain/exercises';
import { getAllFoods } from '../domain/foodSearch';
import { exercises, unitTemplates } from './exercises';
import { recipes } from './recipes';

const imageFiles = Object.keys(import.meta.glob('/public/img/*.png'));

const findDuplicates = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index);

test('Namen und ids gibt es nur einmal', () => {
  expect(findDuplicates(exercises.map(exercise => exercise.name))).toEqual([]);
  expect(findDuplicates(recipes.map(recipe => recipe.id))).toEqual([]);
  expect(findDuplicates(getAllFoods([]).map(food => food.name))).toEqual([]);
});

test('jede Übung mit Bild hat alle drei Dateien', () => {
  const files = exercises.flatMap(({ image }) =>
    (image ? ['1', '2', 't'] : []).map(end => `/public/img/${image}-${end}.png`),
  );
  expect(files.filter(file => !imageFiles.includes(file))).toEqual([]);
});

test('jede Übung trainiert mindestens einen Muskel direkt', () => {
  const incomplete = exercises.filter(({ muscles }) => !Object.values(muscles).includes(1));
  expect(incomplete.map(exercise => exercise.name)).toEqual([]);
});

test.each(Object.keys(unitTemplates))('%s ist im Gym und zuhause vollständig', name => {
  const exerciseCount = unitTemplates[name]?.length;
  expect(createUnit(name).exercises).toHaveLength(exerciseCount ?? NaN);
  expect(createUnit(name, true).exercises).toHaveLength(exerciseCount ?? NaN);
});
