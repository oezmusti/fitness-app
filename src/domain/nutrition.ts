/* Nährwerte, Mahlzeiten und Tagebuch */
import { recipes } from '../data/recipes';
import type { Food, FoodLogEntry, FoodPortion, IsoDate, Meal, Nutrition } from '../types';
import { createId } from '../utils/format';

export const MEALS: Meal[] = ['Frühstück', 'Mittag', 'Abend', 'Snack'];

const FAT_SHARE_OF_KCAL = 0.3;
const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };

export const findRecipe = (id: string | undefined) => recipes.find(recipe => recipe.id === id);

const roundToTenth = (value: number) => Math.round(value * 10) / 10;

export function calculateNutrition(food: Food, grams: number): Nutrition {
  const factor = grams / food.grams;
  return {
    kcal: Math.round(food.kcal * factor),
    protein: roundToTenth(food.protein * factor),
    carbs: roundToTenth((food.carbs || 0) * factor),
    fat: roundToTenth((food.fat || 0) * factor),
  };
}

export function sumNutrition(entries: Nutrition[]): Nutrition {
  return entries.reduce(
    (sum, entry) => ({
      kcal: sum.kcal + entry.kcal,
      protein: sum.protein + entry.protein,
      carbs: sum.carbs + (entry.carbs || 0),
      fat: sum.fat + (entry.fat || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export const sumPortions = (portions: FoodPortion[]) =>
  sumNutrition(portions.map(({ food, grams }) => calculateNutrition(food, grams)));

/** Fett und Kohlenhydrate haben kein eigenes Ziel, sie ergeben sich aus Kalorien und Protein. */
export function getMacroGoals({ kcal, protein }: { kcal: number; protein: number }) {
  const fat = (kcal * FAT_SHARE_OF_KCAL) / KCAL_PER_GRAM.fat;
  const remainingKcal = kcal - protein * KCAL_PER_GRAM.protein - fat * KCAL_PER_GRAM.fat;
  return { protein, carbs: Math.max(0, remainingKcal / KCAL_PER_GRAM.carbs), fat };
}

export const getEntriesOfDay = (foodLog: FoodLogEntry[], date: IsoDate) =>
  foodLog.filter(entry => entry.date === date);

export const createFoodLogEntry = (
  { food, grams }: FoodPortion,
  { date, meal }: { date: IsoDate; meal: Meal },
): FoodLogEntry => ({
  id: createId(),
  date,
  meal,
  name: food.name,
  grams,
  ...calculateNutrition(food, grams),
});

export function getMealForCurrentTime(): Meal {
  const hour = new Date().getHours();
  if (hour < 11) return 'Frühstück';
  if (hour < 16) return 'Mittag';
  if (hour < 22) return 'Abend';
  return 'Snack';
}
