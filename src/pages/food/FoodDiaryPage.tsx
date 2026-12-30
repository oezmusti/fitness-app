import { BowlFoodIcon, CoffeeIcon, CookieIcon, CookingPotIcon, BreadIcon,  type Icon } from '@phosphor-icons/react';
import { IconButton, LinkRow } from '../../components/buttons';
import { DateSwitcher } from '../../components/DateSwitcher';
import { PageHeader, SectionTitle } from '../../components/layout';
import { ProgressBar } from '../../components/numbers';
import { getEntriesOfDay, MEALS, sumNutrition } from '../../domain/nutrition';
import { updateDataWithUndo, useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import type { FoodLogEntry, Meal } from '../../types';
import { addDays, formatDate, today } from '../../utils/dates';
import { formatNumber, toPercent } from '../../utils/format';
import { FoodTabs } from './FoodTabs';

const MEAL_ICONS: Record<Meal, Icon> = {
  Frühstück: BreadIcon,
  Mittag: BowlFoodIcon,
  Abend: CookingPotIcon,
  Snack: CookieIcon,
};

const removeEntry = (entryId: string) =>
  updateDataWithUndo('Eintrag gelöscht.', data => {
    data.foodLog = data.foodLog.filter(entry => entry.id !== entryId);
  });

function DaySummary({ entries }: { entries: FoodLogEntry[] }) {
  const { dailyGoal } = useAppData();
  const { kcal, protein } = sumNutrition(entries);
  return (
    <div className="macros panel">
      <div>
        <span className="number">
          {formatNumber(kcal, 0)} von {formatNumber(dailyGoal.kcal, 0)} kcal
        </span>
        <span className="muted number">
          {formatNumber(protein, 0)} / {formatNumber(dailyGoal.protein, 0)} g Protein
        </span>
        <ProgressBar percent={toPercent(kcal, dailyGoal.kcal)} />
      </div>
    </div>
  );
}

const EntryRow = ({ entry }: { entry: FoodLogEntry }) => (
  <div className="row">
    <div>
      <b>{entry.name}</b>
      <span className="muted number">
        {entry.grams ? `${formatNumber(entry.grams, 0)} g · ` : ''}
        {formatNumber(entry.protein, 0)} g Protein
      </span>
    </div>
    <span className="number">{entry.kcal}</span>
    <IconButton icon="close" label={`${entry.name} löschen`} isQuiet onClick={() => removeEntry(entry.id)} />
  </div>
);

function MealTitle({ meal }: { meal: Meal }) {
  const MealIcon = MEAL_ICONS[meal];
  return (
    <span className="meal-title">
      <MealIcon size={22} aria-hidden="true" />
      {meal}
    </span>
  );
}

interface MealSectionProps {
  meal: Meal;
  entries: FoodLogEntry[];
  onAdd: () => void;
}

const MealSection = ({ meal, entries, onAdd }: MealSectionProps) => (
  <>
    <SectionTitle title={<MealTitle meal={meal} />}>
      {entries.length > 0 && (
        <span className="muted number">{formatNumber(sumNutrition(entries).kcal, 0)} kcal</span>
      )}
      <IconButton icon="plus" label={`${meal} hinzufügen`} onClick={onAdd} />
    </SectionTitle>
    <div className="list">
      {entries.map(entry => (
        <EntryRow key={entry.id} entry={entry} />
      ))}
    </div>
  </>
);

/** Ess-Tagebuch */
export function FoodDiaryPage({ view }: { view: ViewOf<'foodDiary'> }) {
  const { foodLog } = useAppData();
  const date = view.date ?? today();
  const isToday = date === today();
  const entries = getEntriesOfDay(foodLog, date);
  return (
    <main>
      <PageHeader title="Essen" />
      <FoodTabs view={view} />
      <DateSwitcher
        label={isToday ? 'Heute' : formatDate(date, { weekday: 'short', day: 'numeric', month: 'long' })}
        previousLabel="Tag zurück"
        nextLabel="Tag vor"
        isLast={isToday}
        onChange={step => updateView({ page: 'foodDiary', date: addDays(date, step) })}
      />
      <DaySummary entries={entries} />
      {MEALS.map(meal => (
        <MealSection
          key={meal}
          meal={meal}
          entries={entries.filter(entry => entry.meal === meal)}
          onAdd={() => goTo({ page: 'addFood', date: view.date, meal })}
        />
      ))}
      <div className="list spaced">
        <LinkRow title="Eigenes Gericht anlegen" onClick={() => goTo({ page: 'newDish' })} />
      </div>
    </main>
  );
}
