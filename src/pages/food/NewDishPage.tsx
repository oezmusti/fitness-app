import { IconButton, TextButton } from '../../components/buttons';
import { TextField } from '../../components/Form';
import { PageHeader, SectionTitle } from '../../components/layout';
import { NutritionStats } from '../../components/numbers';
import { FOOD_SOURCE, hasFood, parseFoodText } from '../../domain/foodSearch';
import { calculateNutrition, sumPortions } from '../../domain/nutrition';
import { useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { FoodPortion } from '../../types';
import { saveOwnFood } from './saveOwnFood';

const updateDish = (change: Partial<ViewOf<'newDish'>>) => updateView({ page: 'newDish', ...change });

function saveDish(name: string, portions: FoodPortion[]) {
  if (!name) return showToast('Gib deinem Gericht einen Namen.');
  const grams = portions.reduce((sum, portion) => sum + portion.grams, 0);
  saveOwnFood({ name, isDish: 1, ...sumPortions(portions), grams });
  goTo({ page: 'foodItem', foodName: name, foodSource: FOOD_SOURCE.ownDish, grams });
  showToast('Gericht gespeichert.');
}

function IngredientList({ portions }: { portions: FoodPortion[] }) {
  const remove = (removedIndex: number) =>
    updateDish({ portions: portions.filter((_, index) => index !== removedIndex) });
  return (
    <>
      <SectionTitle title="Zutaten" />
      <div className="list">
        {portions.map(({ food, grams }, index) => (
          <div className="row" key={index}>
            <div>
              <b>{food.name}</b>
              <span className="muted number">{grams} g</span>
            </div>
            <span className="number">{calculateNutrition(food, grams).kcal} kcal</span>
            <IconButton icon="close" label={`${food.name} entfernen`} isQuiet onClick={() => remove(index)} />
          </div>
        ))}
      </div>
      <NutritionStats {...sumPortions(portions)} />
    </>
  );
}

/** Eigenes Gericht aus Zutaten zusammenstellen */
export function NewDishPage({ view }: { view: ViewOf<'newDish'> }) {
  const { ownFoods } = useAppData();
  const { name = '', query = '', portions = [], missingText } = view;

  // Was nicht gefunden wurde, bleibt im Eingabefeld stehen
  const addIngredients = () => {
    const entries = parseFoodText(ownFoods, query);
    if (!entries.length) return showToast('Schreib zuerst Zutaten auf.');
    const newPortions = entries.filter(hasFood).map(({ food, grams }) => ({ food, grams }));
    const missingNames = entries.filter(entry => !hasFood(entry)).map(entry => entry.text);
    const newMissingText = missingNames.join(', ');
    updateDish({
      portions: [...portions, ...newPortions],
      missingText: newMissingText,
      query: newMissingText,
    });
  };

  return (
    <main>
      <PageHeader title="Eigenes Gericht" backTo={{ page: 'foodDiary' }}>
        {portions.length > 0 && (
          <TextButton onClick={() => saveDish(name.trim(), portions)}>Speichern</TextButton>
        )}
      </PageHeader>
      <div className="form">
        <TextField
          label="Name"
          placeholder="Mein Hähnchen-Reis"
          value={name}
          onChange={event => updateDish({ name: event.target.value })}
        />
      </div>
      <div className="search-row spaced">
        <input
          aria-label="Zutaten"
          placeholder="z. B. 200 g Hähnchenbrust, 80 g Reis"
          autoComplete="off"
          value={query}
          onChange={event => updateDish({ query: event.target.value })}
        />
        <IconButton icon="plus" label="Zutaten übernehmen" onClick={addIngredients} />
      </div>
      {missingText && (
        <p className="negative spaced">
          Nicht gefunden: {missingText}. Leg es beim Eintragen als eigenes Produkt an.
        </p>
      )}
      {portions.length > 0 ? (
        <IngredientList portions={portions} />
      ) : (
        <p className="note">Schreib alle Zutaten mit Komma getrennt auf und tipp auf das Plus.</p>
      )}
    </main>
  );
}
