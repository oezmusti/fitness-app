/* Tagesvorschlag: zufällig, passend zum Tagesziel, ohne Gerichte der letzten Tage */
import { recipes } from '../data/recipes';
import type { AppData, Meal, Recipe } from '../types';
import { addDays, today } from '../utils/dates';
import { findRecipe, sumNutrition } from './nutrition';

type SuggestedMeal = Exclude<Meal, 'Snack'>;
type RecipeIds = Record<SuggestedMeal, string>;

/** Welche Rezepte zu welcher Mahlzeit passen: Anfangsbuchstaben der Rezept-ids */
const CATEGORIES_OF_MEAL: Record<SuggestedMeal, string[]> = {
  Frühstück: ['F'],
  Mittag: ['M'],
  Abend: ['A', 'C'],
};
const SUGGESTED_MEALS = Object.keys(CATEGORIES_OF_MEAL) as SuggestedMeal[];

const ATTEMPTS = 40;
const BEST_ATTEMPTS = 14;
const DAYS_WITHOUT_REPEAT = 3;
/** Der Rest des Tagesziels bleibt für Snacks frei. */
const TARGET_KCAL_SHARE = 0.84;
const TARGET_PROTEIN_SHARE = 0.85;

const pickRandom = <Item>(items: Item[]) => items[Math.floor(Math.random() * items.length)] as Item;

/** Rezepte für eine Mahlzeit, möglichst ohne kürzlich gegessene */
function getCandidates(meal: SuggestedMeal, previousId: string | undefined, recentNames: Set<string>) {
  const candidates = recipes.filter(
    ({ id }) => CATEGORIES_OF_MEAL[meal].includes(id.charAt(0)) && id !== previousId,
  );
  const freshCandidates = candidates.filter(recipe => !recentNames.has(recipe.name));
  return freshCandidates.length ? freshCandidates : candidates;
}

/** Abweichung vom Tagesziel, 0 ist ideal */
function calculateDeviation(recipeIds: RecipeIds, { dailyGoal }: AppData): number {
  const suggestedRecipes = SUGGESTED_MEALS.map(meal => findRecipe(recipeIds[meal]) as Recipe);
  const { kcal, protein } = sumNutrition(suggestedRecipes);
  const kcalDeviation = Math.abs(kcal / dailyGoal.kcal - TARGET_KCAL_SHARE);
  const missingProtein = Math.max(0, 1 - protein / (dailyGoal.protein * TARGET_PROTEIN_SHARE));
  return kcalDeviation + missingProtein;
}

/** Würfelt alle Vorschläge neu oder nur den für eine Mahlzeit. */
export function createSuggestion(data: AppData, onlyMeal?: Meal): NonNullable<AppData['suggestion']> {
  const previousIds = data.suggestion?.date === today() ? data.suggestion.recipeIds : {};
  const firstRecentDay = addDays(today(), -DAYS_WITHOUT_REPEAT);
  const recentEntries = data.foodLog.filter(entry => entry.date >= firstRecentDay);
  const recentNames = new Set(recentEntries.map(entry => entry.name));

  const pickRecipeId = (meal: SuggestedMeal) => {
    const previousId = previousIds[meal];
    const isKept = onlyMeal && onlyMeal !== meal;
    return isKept && previousId ? previousId : pickRandom(getCandidates(meal, previousId, recentNames)).id;
  };
  const createAttempt = () => {
    const recipeIds = Object.fromEntries(
      SUGGESTED_MEALS.map(meal => [meal, pickRecipeId(meal)]),
    ) as RecipeIds;
    return { recipeIds, deviation: calculateDeviation(recipeIds, data) };
  };

  const bestAttempts = Array.from({ length: ATTEMPTS }, createAttempt)
    .sort((a, b) => a.deviation - b.deviation)
    .slice(0, BEST_ATTEMPTS);
  return { date: today(), recipeIds: pickRandom(bestAttempts).recipeIds };
}

/** Liefert die Vorschläge für heute oder null, wenn neu gewürfelt werden muss. */
export function getSuggestedRecipes({ suggestion }: AppData): { meal: Meal; recipe: Recipe }[] | null {
  if (suggestion?.date !== today()) return null;
  const suggestions = SUGGESTED_MEALS.flatMap(meal => {
    const recipe = findRecipe(suggestion.recipeIds[meal]);
    return recipe ? [{ meal, recipe }] : [];
  });
  return suggestions.length === SUGGESTED_MEALS.length ? suggestions : null;
}
