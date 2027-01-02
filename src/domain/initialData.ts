import type { AppData } from '../types';
import { createUnit } from './exercises';

/** Der Stand beim allerersten Start: drei Pläne zur Auswahl, sonst leer */
export function createEmptyData(): AppData {
  return {
    formatVersion: 1,
    plans: [
      {
        id: 'p1',
        name: 'Push, Pull, Beine',
        units: [createUnit('Push'), createUnit('Pull'), createUnit('Beine & Bauch')],
      },
      {
        id: 'p2',
        name: 'Fokus Oberkörper',
        units: [createUnit('Brust & Rücken'), createUnit('Beine & Bauch'), createUnit('Schultern & Arme')],
      },
      {
        id: 'p3',
        name: 'Zuhause',
        units: [createUnit('Ganzkörper', true), createUnit('Brust & Rücken', true)],
      },
    ],
    activePlanId: 'p1',
    workouts: [],
    foodLog: [],
    ownFoods: [],
    weights: [],
    dailyGoal: { kcal: 2000, protein: 140 },
    currentWorkout: null,
    suggestion: null,
  };
}

/** Wurde schon etwas eingetragen oder an den Plänen geändert? */
export function hasEntries({
  workouts,
  currentWorkout,
  foodLog,
  ownFoods,
  weights,
  profile,
  plans,
  supplements = [],
  ownExercises = [],
}: AppData) {
  const hasChangedPlans = JSON.stringify(plans) !== JSON.stringify(createEmptyData().plans);
  const lists = [workouts, foodLog, ownFoods, weights, supplements, ownExercises];
  return lists.some(list => list.length > 0) || Boolean(currentWorkout ?? profile) || hasChangedPlans;
}
