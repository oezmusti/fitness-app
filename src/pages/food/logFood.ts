import { createFoodLogEntry, getMealForCurrentTime } from '../../domain/nutrition';
import { updateData } from '../../stores/appData';
import { type FoodEntryState, goTo } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { FoodPortion } from '../../types';
import { today } from '../../utils/dates';

/** Trägt Lebensmittel ein und zeigt danach das Tagebuch. */
export function logFood(portions: FoodPortion[], { date, meal }: FoodEntryState, message: string) {
  const time = { date: date ?? today(), meal: meal ?? getMealForCurrentTime() };
  updateData(data => {
    data.foodLog.push(...portions.map(portion => createFoodLogEntry(portion, time)));
  });
  goTo({ page: 'foodDiary', date });
  showToast(message);
}

/** Die Angaben, die beim Wechsel zwischen den Seiten zum Eintragen mitgenommen werden */
export const getFoodEntryState = ({ date, meal, query }: FoodEntryState): FoodEntryState => ({
  date,
  meal,
  query,
});
