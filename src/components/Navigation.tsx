import { type PageName, resetTo, useNavigation } from '../stores/navigation';
import { classNames } from '../utils/dom';
import { Icon, type IconName } from './Icon';

type TabPage = 'today' | 'training' | 'foodDiary' | 'progress';

const TABS: { page: TabPage; label: string; icon: IconName }[] = [
  { page: 'today', label: 'Heute', icon: 'home' },
  { page: 'training', label: 'Training', icon: 'dumbbell' },
  { page: 'foodDiary', label: 'Essen', icon: 'food' },
  { page: 'progress', label: 'Fortschritt', icon: 'chart' },
];

/** Welcher Bereich auf einer Seite hervorgehoben ist */
const TAB_OF_PAGE: Record<PageName, TabPage> = {
  today: 'today',
  settings: 'today',
  profile: 'today',
  training: 'training',
  todayOnly: 'training',
  unit: 'training',
  plan: 'training',
  calendar: 'training',
  exercises: 'training',
  exercise: 'training',
  ownExercise: 'training',
  exercisePicker: 'training',
  workout: 'training',
  workoutFinished: 'training',
  workoutSummary: 'training',
  foodDiary: 'foodDiary',
  addFood: 'foodDiary',
  foodItem: 'foodDiary',
  newProduct: 'foodDiary',
  newDish: 'foodDiary',
  barcode: 'foodDiary',
  recipes: 'foodDiary',
  subs: 'foodDiary',
  editSubs: 'foodDiary',
  recipe: 'foodDiary',
  progress: 'progress',
  monthlyReport: 'progress',
};

export function Navigation({ isInert }: { isInert: boolean }) {
  const { view } = useNavigation();
  return (
    <nav aria-label="Bereiche" inert={isInert}>
      {TABS.map(({ page, label, icon }) => {
        const isActive = page === TAB_OF_PAGE[view.page];
        return (
          <button
            type="button"
            key={page}
            className={classNames(isActive && 'active')}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => resetTo({ page })}
          >
            <Icon name={icon} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
