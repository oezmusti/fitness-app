import { updateData } from '../../stores/appData';
import type { OwnFood } from '../../types';

/** Speichert ein eigenes Lebensmittel. Eines mit gleichem Namen wird ersetzt. */
export const saveOwnFood = (food: OwnFood) =>
  updateData(data => {
    data.ownFoods = [...data.ownFoods.filter(existingFood => existingFood.name !== food.name), food];
  });
