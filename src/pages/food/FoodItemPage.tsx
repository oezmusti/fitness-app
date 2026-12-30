import { useState } from 'react';
import { LinkRow, TextButton } from '../../components/buttons';
import { TextField } from '../../components/Form';
import { PageHeader } from '../../components/layout';
import { NutritionStats } from '../../components/numbers';
import { findFood, FOOD_SOURCE } from '../../domain/foodSearch';
import { calculateNutrition } from '../../domain/nutrition';
import { useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import { parseNumber } from '../../utils/format';
import { getFoodEntryState, logFood } from './logFood';

/** Menge eines Lebensmittels wählen und eintragen */
export function FoodItemPage({ view }: { view: ViewOf<'foodItem'> }) {
  const { ownFoods } = useAppData();
  const { foodName, foodSource, grams } = view;
  // Der Text bleibt beim Tippen stehen, auch wenn er noch keine fertige Zahl ist, zum Beispiel „12,“
  const [gramsText, setGramsText] = useState(String(grams));
  const food = findFood(ownFoods, foodName, foodSource);
  if (!food) return null;

  const changeGrams = (text: string) => {
    setGramsText(text);
    updateView({ page: 'foodItem', grams: parseNumber(text) });
  };
  const setPortion = (factor: number) => changeGrams(String(Math.round(food.defaultGrams * factor)));
  const submit = () => {
    if (grams <= 0) return showToast('Trag eine Menge ein.');
    logFood([{ food, grams }], view, `${food.name} eingetragen.`);
  };

  const { recipeId } = food;
  return (
    <main>
      <PageHeader title={food.name} backTo={{ page: 'addFood', ...getFoodEntryState(view) }}>
        <TextButton onClick={submit}>Eintragen</TextButton>
      </PageHeader>
      <div className="form">
        <TextField
          label="Menge in Gramm"
          inputMode="decimal"
          value={gramsText}
          onChange={event => changeGrams(event.target.value)}
        />
      </div>
      <div className="chips">
        <button type="button" onClick={() => setPortion(0.5)}>
          Halb
        </button>
        <button type="button" onClick={() => setPortion(1)}>
          {food.source === FOOD_SOURCE.ingredient ? '100 g' : '1 Portion'}
        </button>
      </div>
      <NutritionStats {...calculateNutrition(food, grams)} />
      <p className="note">{food.source}</p>
      {recipeId && (
        <div className="list">
          <LinkRow title="Rezept öffnen" onClick={() => goTo({ page: 'recipe', recipeId })} />
        </div>
      )}
    </main>
  );
}
