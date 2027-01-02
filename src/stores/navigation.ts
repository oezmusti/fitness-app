/*
  Seiten wechseln und merken, wohin „Zurück“ führt.

  Eine View beschreibt eine Seite mit allem, was dort ausgewählt ist, zum Beispiel Filter oder Suchtext.
  So sieht eine Seite nach „Zurück“ wieder genauso aus wie vorher.
*/
import { create } from 'zustand';
import { findExercise, type MuscleGroup } from '../domain/exercises';
import type { FoodSource } from '../domain/foodSearch';
import { findPlan } from '../domain/training';
import type { AppData, Equipment, FoodPortion, IsoDate, IsoMonth, Meal, ScannedFood } from '../types';
import { getData } from './appData';
import { closeMealSheet } from './mealSheet';

export interface ExerciseFilterState {
  search?: string;
  muscleGroup?: MuscleGroup | 'Kardio';
  equipment?: Equipment | 'home' | 'own';
}

/** Wozu Übungen ausgewählt werden */
export type PickerPurpose =
  | { type: 'plan'; planId: string; unitIndex: number }
  | { type: 'today' }
  | { type: 'currentWorkout' }
  | { type: 'swap'; exerciseIndex: number };

/** Was beim Eintragen von Essen zwischen den Seiten erhalten bleibt */
export interface FoodEntryState {
  date?: IsoDate;
  meal?: Meal;
  query?: string;
}

export type PickerView = {
  page: 'exercisePicker';
  purpose: PickerPurpose;
  selectedNames: string[];
} & ExerciseFilterState;

export type View =
  | { page: 'today' }
  | {
      page: 'training';
      /** Montag einer früheren Woche, ohne Angabe die aktuelle */
      monday?: IsoDate;
    }
  | { page: 'todayOnly'; isAtHome?: boolean }
  | { page: 'unit'; planId: string; unitIndex: number }
  | { page: 'plan'; planId: string }
  | { page: 'calendar'; month?: IsoMonth; selectedDate?: IsoDate }
  | ({ page: 'exercises' } & ExerciseFilterState)
  | { page: 'exercise'; exerciseName: string }
  | PickerView
  | {
      page: 'ownExercise';
      /** Gesetzt beim Bearbeiten, sonst entsteht eine neue Übung */
      exerciseName?: string;
      suggestedName?: string;
      /** Auswahl, aus der heraus die Übung angelegt wird */
      picker?: PickerView;
    }
  | { page: 'workout' }
  | { page: 'workoutFinished'; workoutId: string }
  | { page: 'workoutSummary'; workoutId: string }
  | { page: 'foodDiary'; date?: IsoDate; category?: string }
  | ({ page: 'addFood' } & FoodEntryState)
  | ({ page: 'foodItem'; foodName: string; foodSource: FoodSource; grams: number } & FoodEntryState)
  | ({
      page: 'newProduct';
      productName?: string;
      barcode?: string;
      scannedFood?: ScannedFood;
    } & FoodEntryState)
  | ({ page: 'barcode' } & FoodEntryState)
  | { page: 'newDish'; name?: string; query?: string; portions?: FoodPortion[]; missingText?: string }
  | { page: 'recipes'; category?: string; search?: string; date?: IsoDate }
  | { page: 'subs'; category?: string; date?: IsoDate }
  | { page: 'editSubs' }
  | { page: 'recipe'; recipeId: string; portions?: number; checkedIds?: string[] }
  | { page: 'progress'; exerciseName?: string }
  | { page: 'monthlyReport'; month?: IsoMonth }
  | { page: 'profile' }
  | { page: 'settings' };

export type PageName = View['page'];
export type ViewOf<Page extends PageName> = Extract<View, { page: Page }>;

type Transition = 'fade-up' | 'slide-in' | 'slide-back';

interface NavigationState {
  view: View;
  /** Neue Nummer bei jedem Seitenwechsel */
  visitId: number;
  transition: Transition;
  scrollPosition: number;
  /** Besuchte Seiten samt Scrollposition, die letzte am Ende */
  history: { view: View; scrollPosition: number }[];
}

/** Hauptseiten: Hier beginnt der Verlauf für „Zurück“ neu. */
const MAIN_PAGES: PageName[] = [
  'today',
  'training',
  'calendar',
  'exercises',
  'foodDiary',
  'subs',
  'recipes',
  'progress',
];

/** Seiten, auf die „Zurück“ nicht führt */
const PAGES_WITHOUT_RETURN: PageName[] = [
  'barcode',
  'newProduct',
  'exercisePicker',
  'ownExercise',
  'workoutFinished',
];

const MAX_HISTORY_LENGTH = 30;

export const useNavigation = create<NavigationState>(() => ({
  view: { page: 'today' },
  visitId: 0,
  transition: 'fade-up',
  scrollPosition: 0,
  history: [],
}));

export const isMainPage = (page: PageName) => MAIN_PAGES.includes(page);

function isSamePage(viewA: View, viewB: View): boolean {
  switch (viewA.page) {
    case 'recipe':
      return viewB.page === viewA.page && viewB.recipeId === viewA.recipeId;
    case 'exercise':
      return viewB.page === viewA.page && viewB.exerciseName === viewA.exerciseName;
    case 'plan':
      return viewB.page === viewA.page && viewB.planId === viewA.planId;
    case 'unit':
      return (
        viewB.page === viewA.page && viewB.planId === viewA.planId && viewB.unitIndex === viewA.unitIndex
      );
    case 'workoutSummary':
      return viewB.page === viewA.page && viewB.workoutId === viewA.workoutId;
    default:
      return viewB.page === viewA.page;
  }
}

/** Gibt es die Seite noch? Ein Plan oder Training kann inzwischen gelöscht sein. */
function isAvailable(view: View, data: AppData): boolean {
  if (PAGES_WITHOUT_RETURN.includes(view.page)) return false;
  switch (view.page) {
    case 'workout':
      return Boolean(data.currentWorkout);
    case 'plan':
      return Boolean(findPlan(data, view.planId));
    case 'unit':
      return Boolean(findPlan(data, view.planId)?.units[view.unitIndex]);
    case 'exercise':
      return (
        Boolean(findExercise(view.exerciseName)) ||
        data.workouts.some(({ exercises }) => exercises.some(({ name }) => name === view.exerciseName))
      );
    case 'workoutSummary':
      return data.workouts.some(workout => workout.id === view.workoutId);
    default:
      return true;
  }
}

function showPage({ view, ...rest }: Omit<NavigationState, 'visitId'>) {
  closeMealSheet();
  useNavigation.setState(({ visitId }) => ({
    view,
    ...rest,
    visitId: visitId + 1,
    history: isMainPage(view.page) ? [] : rest.history,
  }));
}

/** Öffnet eine Seite, zum Beispiel goTo({ page: 'recipe', recipeId: 'F1' }). */
export function goTo(view: View) {
  const { view: currentView, history } = useNavigation.getState();

  // Schon besuchte Seiten werden wieder aufgerufen, statt sie doppelt in den Verlauf zu legen
  const index = history.findIndex(
    visit => isSamePage(visit.view, view) && isAvailable(visit.view, getData()),
  );
  const visit = history[index];
  if (visit) {
    showPage({
      view: { ...visit.view, ...view } as View,
      scrollPosition: visit.scrollPosition,
      transition: 'slide-back',
      history: history.slice(0, index),
    });
    return;
  }

  const currentVisit = { view: currentView, scrollPosition: window.scrollY };
  showPage({
    view,
    scrollPosition: 0,
    transition: isMainPage(view.page) ? 'fade-up' : 'slide-in',
    history: isSamePage(currentView, view) ? history : [...history, currentVisit].slice(-MAX_HISTORY_LENGTH),
  });
}

/** Geht eine Seite zurück. Ohne Verlauf öffnet sich die Ersatzseite. */
export function goBack(fallback: View) {
  const { view: currentView, history } = useNavigation.getState();
  // Wer beim Anlegen einer Übung abbricht, behält seine bisherige Auswahl
  const isPickerNext = currentView.page === 'ownExercise' && history.at(-1)?.view.page === 'exercisePicker';
  const index = isPickerNext
    ? history.length - 1
    : history.findLastIndex(visit => isAvailable(visit.view, getData()));
  const visit = history[index];
  if (visit) showPage({ ...visit, transition: 'slide-back', history: history.slice(0, index) });
  else goTo(fallback);
}

/** Öffnet eine Seite, als wäre die App dort gestartet. Für die aktuelle Seite, wenn es sie nicht mehr gibt. */
export function resetTo(view: View) {
  showPage({ view, scrollPosition: 0, transition: 'fade-up', history: [] });
}

/** Ändert nur die Auswahl auf der aktuellen Seite, zum Beispiel einen Filter. */
export function updateView<Page extends PageName>(change: Partial<ViewOf<Page>> & { page: Page }) {
  useNavigation.setState(({ view }) =>
    view.page === change.page ? { view: { ...view, ...change } as View } : {},
  );
}
