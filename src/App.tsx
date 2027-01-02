import { type ComponentType, useEffect, useLayoutEffect, useState } from 'react';
import { Navigation } from './components/Navigation';
import { PortraitHint } from './components/PortraitHint';
import { Toast } from './components/Toast';
import { UpdateBanner } from './components/UpdateBanner';
import { useKeyboardBehavior } from './hooks/useKeyboardBehavior';
import { useSwipeBack } from './hooks/useSwipeBack';
import { useToday } from './hooks/useToday';
import { AddFoodPage } from './pages/food/AddFoodPage';
import { BarcodePage } from './pages/food/BarcodePage';
import { EditSubsPage } from './pages/food/EditSubsPage';
import { FoodDiaryPage } from './pages/food/FoodDiaryPage';
import { FoodItemPage } from './pages/food/FoodItemPage';
import { MealSheet } from './pages/food/MealSheet';
import { NewDishPage } from './pages/food/NewDishPage';
import { NewProductPage } from './pages/food/NewProductPage';
import { RecipePage } from './pages/food/RecipePage';
import { RecipesPage } from './pages/food/RecipesPage';
import { SubPage } from './pages/food/SubPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { MonthlyReportPage } from './pages/progress/MonthlyReportPage';
import { ProgressPage } from './pages/progress/ProgressPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { TodayPage } from './pages/today/TodayPage';
import { CalendarPage } from './pages/training/CalendarPage';
import { ExercisePage } from './pages/training/ExercisePage';
import { ExercisePickerPage } from './pages/training/ExercisePickerPage';
import { ExercisesPage } from './pages/training/ExercisesPage';
import { OwnExercisePage } from './pages/training/OwnExercisePage';
import { PlanPage } from './pages/training/PlanPage';
import { RestTimer } from './pages/training/RestTimer';
import { TodayOnlyPage } from './pages/training/TodayOnlyPage';
import { TrainingPage } from './pages/training/TrainingPage';
import { UnitPage } from './pages/training/UnitPage';
import { WorkoutFinishedPage } from './pages/training/WorkoutFinishedPage';
import { WorkoutPage } from './pages/training/WorkoutPage';
import { WorkoutSummaryPage } from './pages/training/WorkoutSummaryPage';
import { useMealSheet } from './stores/mealSheet';
import { type PageName, useNavigation, type View, type ViewOf } from './stores/navigation';

/** Welche Komponente zu welcher Seite gehört. Neue Seiten hier und in stores/navigation.ts eintragen. */
const PAGES: { [Page in PageName]: ComponentType<{ view: ViewOf<Page> }> } = {
  today: TodayPage,
  training: TrainingPage,
  todayOnly: TodayOnlyPage,
  unit: UnitPage,
  plan: PlanPage,
  calendar: CalendarPage,
  exercises: ExercisesPage,
  exercise: ExercisePage,
  exercisePicker: ExercisePickerPage,
  ownExercise: OwnExercisePage,
  workout: WorkoutPage,
  workoutFinished: WorkoutFinishedPage,
  workoutSummary: WorkoutSummaryPage,
  foodDiary: FoodDiaryPage,
  addFood: AddFoodPage,
  foodItem: FoodItemPage,
  newProduct: NewProductPage,
  barcode: BarcodePage,
  newDish: NewDishPage,
  recipes: RecipesPage,
  recipe: RecipePage,
  progress: ProgressPage,
  monthlyReport: MonthlyReportPage,
  profile: ProfilePage,
  settings: SettingsPage,
  subs: SubPage,
  editSubs: EditSubsPage,
};

/** Danach sind alle Animationen eines Seitenwechsels vorbei. */
const TRANSITION_DURATION = 1200;

const clickBackButton = () => {
  if (!useMealSheet.getState().recipe) document.getElementById('back-button')?.click();
};

/** Die aktuelle Seite mit Animation. Durch den key beginnt jeder Besuch einer Seite neu. */
function CurrentPage({ view, transition }: { view: View; transition: string }) {
  const [isAnimating, setIsAnimating] = useState(true);

  // Danach sollen neue Teile der Seite, zum Beispiel ein gewählter Tag, ohne Animation erscheinen
  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(false), TRANSITION_DURATION);
    return () => clearTimeout(timer);
  }, []);

  const Page = PAGES[view.page] as ComponentType<{ view: View }>;
  return (
    <div className={isAnimating ? transition : undefined}>
      <Page view={view} />
    </div>
  );
}

export function App() {
  const { view, visitId, transition, scrollPosition } = useNavigation();
  const { recipe: sheetRecipe } = useMealSheet();
  useKeyboardBehavior();
  useSwipeBack(clickBackButton);
  // Zeichnet die App neu, wenn ein neuer Tag begonnen hat
  useToday();

  useLayoutEffect(() => {
    window.scrollTo(0, scrollPosition);
  }, [visitId, scrollPosition]);

  const isSheetOpen = Boolean(sheetRecipe);
  return (
    <>
      <div id="app" inert={isSheetOpen}>
        <CurrentPage key={visitId} view={view} transition={transition} />
      </div>
      <Navigation isInert={isSheetOpen} />
      <RestTimer />
      <Toast />
      <UpdateBanner />
      <MealSheet />
      <PortraitHint />
    </>
  );
}
