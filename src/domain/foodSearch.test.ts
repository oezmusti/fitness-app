import { expect, test } from 'vitest';
import { parseFoodText, searchFoods } from './foodSearch';

test('erkennt Mengen im Text', () => {
  const [skyr, eggs, unknown] = parseFoodText([], '200 g Skyr, 2 Eier, 1 Quatsch');
  expect(skyr).toMatchObject({ grams: 200 });
  expect(skyr?.food?.name).toContain('Skyr');
  expect(eggs?.food?.name).toMatch(/^Ei/);
  expect(eggs?.grams).toBeGreaterThan(80);
  expect(unknown?.food).toBeUndefined();
});

test('findet eigene Produkte', () => {
  const ownFood = { name: 'Mein Riegel', grams: 100, kcal: 400, protein: 30, carbs: 40, fat: 10 };
  expect(searchFoods([ownFood], 'riegel')[0]?.name).toBe('Mein Riegel');
});
