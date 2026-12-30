import { useState } from 'react';
import { Button, IconButton } from '../../components/buttons';
import { CheckMark } from '../../components/CheckMark';
import { Sheet } from '../../components/Sheet';
import { calculateNutrition, createFoodLogEntry, getMealForCurrentTime, MEALS } from '../../domain/nutrition';
import { updateData } from '../../stores/appData';
import { closeMealSheet, useMealSheet } from '../../stores/mealSheet';
import { showToast } from '../../stores/toast';
import type { Meal, Recipe } from '../../types';
import { addDays, today } from '../../utils/dates';
import { classNames } from '../../utils/dom';
import { formatNumber } from '../../utils/format';

const PORTION_STEP = 0.5;

const MEAL_OF_CATEGORY: Record<string, Meal> = { F: 'Frühstück', M: 'Mittag', A: 'Abend', S: 'Snack' };

function saveMeal(recipe: Recipe, portions: number, date: string, meal: Meal) {
  const entry = createFoodLogEntry({ food: recipe, grams: recipe.grams * portions }, { date, meal });
  updateData(data => {
    data.foodLog.push({ ...entry, grams: Math.round(entry.grams) });
  });
  closeMealSheet();
  showToast(`Gespeichert: ${meal}${date === today() ? '' : ', gestern'}`, () =>
    updateData(data => {
      data.foodLog = data.foodLog.filter(loggedEntry => loggedEntry.id !== entry.id);
    }),
  );
}

function MealForm({ recipe }: { recipe: Recipe }) {
  const [meal, setMeal] = useState(MEAL_OF_CATEGORY[recipe.id.charAt(0)] ?? getMealForCurrentTime());
  const [portions, setPortions] = useState(1);
  const [date, setDate] = useState(today);

  const { kcal, protein } = calculateNutrition(recipe, recipe.grams * portions);
  const days = [
    { value: today(), label: 'Heute' },
    { value: addDays(today(), -1), label: 'Gestern' },
  ];
  return (
    <>
      <h2>{recipe.name}</h2>
      <p className="muted number">
        {formatNumber(kcal, 0)} kcal · {formatNumber(protein, 0)} g Protein
      </p>
      <div className="list">
        {MEALS.map(name => (
          <button
            type="button"
            className="row"
            key={name}
            aria-pressed={name === meal}
            onClick={() => setMeal(name)}
          >
            <div>
              <b>{name}</b>
            </div>
            <CheckMark isChecked={name === meal} />
          </button>
        ))}
      </div>
      <div className="list spaced">
        <div className="row">
          <div>Portionen</div>
          <IconButton
            icon="minus"
            label="Weniger"
            disabled={portions <= PORTION_STEP}
            onClick={() => setPortions(portions - PORTION_STEP)}
          />
          <span className="number portion-count">{formatNumber(portions)}</span>
          <IconButton icon="plus" label="Mehr" onClick={() => setPortions(portions + PORTION_STEP)} />
        </div>
        <div className="row">
          <div>Tag</div>
          {days.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              className={classNames('toggle', value === date && 'active')}
              aria-pressed={value === date}
              onClick={() => setDate(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <Button className="button-large" onClick={() => saveMeal(recipe, portions, date, meal)}>
        Speichern
      </Button>
    </>
  );
}

/** Pop-up: Rezept zu einer Mahlzeit hinzufügen */
export function MealSheet() {
  const { recipe } = useMealSheet();
  return (
    <Sheet label="Zu Mahlzeit hinzufügen" isOpen={Boolean(recipe)} onClose={closeMealSheet}>
      {recipe && <MealForm recipe={recipe} />}
    </Sheet>
  );
}
