/* Pop-up „Zu Mahlzeit hinzufügen“: Welches Rezept ist gerade gewählt? */
import { create } from 'zustand';
import type { Recipe } from '../types';

export const useMealSheet = create<{ recipe: Recipe | null }>(() => ({ recipe: null }));

export const openMealSheet = (recipe: Recipe) => useMealSheet.setState({ recipe });
export const closeMealSheet = () => useMealSheet.setState({ recipe: null });
