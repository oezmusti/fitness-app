/* Produktdaten von Open Food Facts, einer freien Datenbank (Lizenz ODbL) */
import type { ScannedFood } from '../types';

const API_URL = 'https://world.openfoodfacts.org/api/v2/product/';
const FIELDS = 'product_name,product_name_de,brands,nutriments,serving_quantity';

interface ApiProduct {
  product_name?: string;
  product_name_de?: string;
  brands?: string;
  serving_quantity?: number | string;
  nutriments?: Record<string, number | undefined>;
}

/** Fehlende Werte bleiben leer, damit im Formular keine falsche 0 steht. */
function roundToTenth(value: number | string | undefined): number | undefined {
  const number = Number(value ?? NaN);
  return isNaN(number) ? undefined : Math.round(number * 10) / 10;
}

/**
 * Sucht ein Produkt. food fehlt, wenn es unbekannt ist oder keine Nährwerte hat.
 * Wirft einen Fehler, wenn keine Verbindung möglich ist.
 */
export async function fetchProduct(barcode: string): Promise<{ name: string; food?: ScannedFood }> {
  const response = await fetch(`${API_URL}${barcode}?fields=${FIELDS}`);
  if (response.status !== 404 && !response.ok) throw new Error(`Open Food Facts: ${response.status}`);
  const { product } = (await response.json()) as { product?: ApiProduct };
  const { nutriments } = product ?? {};
  if (!product || nutriments?.['energy-kcal_100g'] == null) return { name: product?.product_name ?? '' };

  const brand = product.brands?.split(',')[0];
  const name = [product.product_name_de || product.product_name, brand].filter(Boolean).join(', ');
  return {
    name,
    food: {
      name,
      kcal: roundToTenth(nutriments['energy-kcal_100g']),
      protein: roundToTenth(nutriments.proteins_100g),
      carbs: roundToTenth(nutriments.carbohydrates_100g),
      fat: roundToTenth(nutriments.fat_100g),
      defaultGrams: roundToTenth(product.serving_quantity) || 100,
    },
  };
}
