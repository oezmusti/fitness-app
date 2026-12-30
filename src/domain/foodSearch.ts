/* Lebensmittel finden und freie Eingaben wie „200 g Skyr, 1 Banane“ verstehen */
import { eatingOut, ingredients } from '../data/foods';
import { recipes } from '../data/recipes';
import type { Food, OwnFood } from '../types';
import { parseNumber } from '../utils/format';

export const FOOD_SOURCE = {
  ownDish: 'Mein Gericht',
  ownProduct: 'Mein Produkt',
  recipe: 'Rezept',
  eatingOut: 'Auswärts, Richtwert',
  ingredient: 'Zutat',
} as const;

export type FoodSource = (typeof FOOD_SOURCE)[keyof typeof FOOD_SOURCE];

/** Lebensmittel mit Herkunft und üblicher Menge */
export interface SearchableFood extends Food {
  source: FoodSource;
  defaultGrams: number;
  recipeId?: string;
}

/** Gewicht eines Stücks in Gramm, zum Beispiel für „2 Eier“ */
const GRAMS_PER_PIECE: Record<string, number> = {
  Eier: 55,
  Banane: 120,
  Apfel: 150,
  Tomaten: 80,
  Karotten: 80,
  Vollkornbrötchen: 65,
  'Vollkorn-Wrap': 62,
  'High-Protein-Pudding': 200,
  Vollkornbrot: 50,
  'Vollkorn-Knäckebrot': 10,
  Paprika: 150,
  Datteln: 8,
};

const FILLER_WORDS = ['und', 'mit', 'aus', 'der', 'die', 'das'];

const builtInFoods: SearchableFood[] = [
  ...recipes.map(recipe => ({
    ...recipe,
    source: FOOD_SOURCE.recipe,
    defaultGrams: recipe.grams,
    recipeId: recipe.id,
  })),
  ...eatingOut.map(food => ({ ...food, source: FOOD_SOURCE.eatingOut, defaultGrams: food.grams })),
  ...ingredients.map(food => ({ ...food, source: FOOD_SOURCE.ingredient, defaultGrams: 100 })),
];

/** Alles, was sich eintragen lässt, eigene Lebensmittel zuerst */
export function getAllFoods(ownFoods: OwnFood[]): SearchableFood[] {
  const searchableOwnFoods = ownFoods.map(food => ({
    ...food,
    source: food.isDish ? FOOD_SOURCE.ownDish : FOOD_SOURCE.ownProduct,
    defaultGrams: food.defaultGrams || food.grams,
  }));
  return [...searchableOwnFoods, ...builtInFoods];
}

export const findFood = (ownFoods: OwnFood[], name: string, source?: FoodSource) =>
  getAllFoods(ownFoods).find(food => food.name === name && (!source || food.source === source));

export const getUsualGrams = (food: SearchableFood) => GRAMS_PER_PIECE[food.name] ?? food.defaultGrams;

/* Suche */

const removeEnding = (word: string) => (word.length > 3 ? word.replace(/(en|er|n|e|s)$/, '') : word);

/** Zerlegt Text in Suchwörter ohne Endungen, damit „Tomate“ auch „Tomaten“ findet. */
export function toSearchWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-zäöüßçığş0-9]+/)
    .filter(word => word.length > 1 && !FILLER_WORDS.includes(word))
    .map(removeEnding);
}

const containsWord = (words: string[], searchWord: string) =>
  words.some(word => word.startsWith(searchWord) || (searchWord.length > 3 && word.includes(searchWord)));

/** Kommen alle Suchwörter im Text vor? */
export function matchesSearch(searchWords: string[], text: string): boolean {
  const words = toSearchWords(text);
  return searchWords.every(searchWord => containsWord(words, searchWord));
}

/** Je höher, desto besser passt das Lebensmittel. */
function rateSearchHit(food: SearchableFood, searchWords: string[]): number {
  const words = toSearchWords(food.name);
  const exactHits = searchWords.filter(searchWord => words.includes(searchWord)).length;
  const isOwnFood = food.source === FOOD_SOURCE.ownDish || food.source === FOOD_SOURCE.ownProduct;
  let sourceBonus = 0;
  if (isOwnFood) sourceBonus = 6;
  else if (food.source === FOOD_SOURCE.ingredient) sourceBonus = 2;
  return (searchWords.length + exactHits) * 10 - words.length + sourceBonus;
}

export function searchFoods(ownFoods: OwnFood[], text: string): SearchableFood[] {
  const searchWords = toSearchWords(text);
  if (!searchWords.length) return [];
  return getAllFoods(ownFoods)
    .filter(food => matchesSearch(searchWords, food.name))
    .map(food => ({ food, rating: rateSearchHit(food, searchWords) }))
    .sort((a, b) => b.rating - a.rating)
    .map(hit => hit.food);
}

/* Freie Eingabe */

export interface ParsedFood {
  text: string;
  /** Fehlt, wenn nichts gefunden wurde. */
  food?: SearchableFood;
  grams: number;
}

const AMOUNT_PATTERN =
  /^(?<amount>\d+(?:[.,]\d+)?|eine?n?|halbe?r?)?\s*(?<unit>kg|gramm|g|ml|x|stück|portion(?:en)?)?\s+?(?<name>.+)$/i;

function parseAmount(text: string | undefined): number | undefined {
  if (!text) return undefined;
  if (/^ein/i.test(text)) return 1;
  if (/^halb/i.test(text)) return 0.5;
  return parseNumber(text);
}

function toGrams(amount: number | undefined, unit: string, food: SearchableFood): number {
  if (unit === 'kg') return (amount ?? 0) * 1000;
  if (/^(g|gramm|ml)$/.test(unit)) return amount ?? 0;
  return (amount ?? 1) * getUsualGrams(food);
}

function parseEntry(ownFoods: OwnFood[], entry: string): ParsedFood {
  const { amount, unit = '', name } = entry.match(AMOUNT_PATTERN)?.groups ?? {};
  const text = name && (amount || unit) ? name : entry;
  const [food] = searchFoods(ownFoods, text);
  const grams = food ? toGrams(parseAmount(amount), unit.toLowerCase(), food) : 0;
  return { text, food, grams: Math.round(grams) };
}

export function parseFoodText(ownFoods: OwnFood[], text: string): ParsedFood[] {
  return text
    .split(/,(?!\d)|\+|\n|;|\bund\b/i)
    .map(entry => entry.trim())
    .filter(Boolean)
    .map(entry => parseEntry(ownFoods, entry));
}

export const hasFood = (entry: ParsedFood): entry is ParsedFood & { food: SearchableFood } =>
  Boolean(entry.food);
