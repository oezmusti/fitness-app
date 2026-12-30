import { Button, IconButton, LinkRow } from '../../components/buttons';
import { PageHeader, SectionTitle } from '../../components/layout';
import { Chips } from '../../components/OptionButtons';
import {
  findFood,
  getUsualGrams,
  hasFood,
  type ParsedFood,
  parseFoodText,
  type SearchableFood,
  searchFoods,
} from '../../domain/foodSearch';
import { calculateNutrition, getMealForCurrentTime, MEALS, sumPortions } from '../../domain/nutrition';
import { useAppData } from '../../stores/appData';
import { type FoodEntryState, goTo, updateView, type ViewOf } from '../../stores/navigation';
import type { AppData } from '../../types';
import { formatNumber, pluralize } from '../../utils/format';
import { getFoodEntryState, logFood } from './logFood';

const MAX_SEARCH_HITS = 12;
const MAX_RECENT_FOODS = 5;

interface FoodRowProps {
  food: SearchableFood;
  grams: number;
  /** Menge für die nächste Seite, wenn sie von grams abweicht */
  openWithGrams?: number;
  entryState: FoodEntryState;
}

function FoodRow({ food, grams, openWithGrams = grams, entryState }: FoodRowProps) {
  const { kcal, protein } = calculateNutrition(food, grams);
  const open = () =>
    goTo({
      ...entryState,
      page: 'foodItem',
      foodName: food.name,
      foodSource: food.source,
      grams: openWithGrams,
    });
  return (
    <button type="button" className="row" onClick={open}>
      <div>
        <b>{food.name}</b>
        <span className="muted number">
          {food.source} · {grams} g · {formatNumber(protein, 0)} g Protein
        </span>
      </div>
      <span className="number">{kcal} kcal</span>
    </button>
  );
}

const openNewProduct = (productName: string, entryState: FoodEntryState) =>
  goTo({ ...entryState, page: 'newProduct', productName });

/** Mehrere Lebensmittel mit Mengen auf einmal */
function ParsedFoods({ entries, entryState }: { entries: ParsedFood[]; entryState: FoodEntryState }) {
  const portions = entries.filter(hasFood);
  const logAll = () =>
    logFood(portions, entryState, `${pluralize(portions.length, 'Eintrag', 'Einträge')} gespeichert.`);
  return (
    <>
      <SectionTitle title="Erkannt">
        {portions.length > 0 && (
          <Button onClick={logAll}>Eintragen ({formatNumber(sumPortions(portions).kcal, 0)} kcal)</Button>
        )}
      </SectionTitle>
      <div className="list">
        {entries.map(({ text, food, grams }, index) =>
          food ? (
            <FoodRow key={index} food={food} grams={grams} entryState={entryState} />
          ) : (
            <LinkRow
              key={index}
              title={text}
              description="Nicht gefunden. Tippen und selbst anlegen."
              icon="plus"
              onClick={() => openNewProduct(text, entryState)}
            />
          ),
        )}
      </div>
    </>
  );
}

function SearchHits({ query, entryState }: { query: string; entryState: FoodEntryState }) {
  const { ownFoods } = useAppData();
  const hits = searchFoods(ownFoods, query).slice(0, MAX_SEARCH_HITS);
  return (
    <>
      <SectionTitle title="Treffer" />
      <div className="list">
        {hits.map(food => (
          <FoodRow
            key={food.source + food.name}
            food={food}
            grams={getUsualGrams(food)}
            entryState={entryState}
          />
        ))}
        <button type="button" className="row positive" onClick={() => openNewProduct(query, entryState)}>
          „{query}“ als eigenes Produkt anlegen
        </button>
      </div>
    </>
  );
}

/** Die zuletzt gegessenen Lebensmittel, jedes nur einmal */
function getRecentFoods({ foodLog, ownFoods }: AppData) {
  const checkedNames = new Set<string>();
  const recentFoods: { food: SearchableFood; grams: number }[] = [];
  for (const { name, grams } of [...foodLog].reverse()) {
    if (recentFoods.length === MAX_RECENT_FOODS) break;
    if (checkedNames.has(name)) continue;
    checkedNames.add(name);
    const food = findFood(ownFoods, name);
    if (food) recentFoods.push({ food, grams });
  }
  return recentFoods;
}

function RecentFoods({ entryState }: { entryState: FoodEntryState }) {
  const recentFoods = getRecentFoods(useAppData());
  return (
    <>
      {recentFoods.length > 0 && (
        <>
          <SectionTitle title="Zuletzt gegessen" />
          <div className="list">
            {recentFoods.map(({ food, grams }) => (
              <FoodRow
                key={food.name}
                food={food}
                grams={grams}
                openWithGrams={getUsualGrams(food)}
                entryState={entryState}
              />
            ))}
          </div>
        </>
      )}
      <p className="note">Schreib oder diktier einfach los. Mehrere Sachen mit Komma trennen.</p>
      <div className="list">
        <LinkRow title="Alle Rezepte" onClick={() => goTo({ page: 'recipes', date: entryState.date })} />
      </div>
    </>
  );
}

function Results({ entryState }: { entryState: FoodEntryState }) {
  const { ownFoods } = useAppData();
  const query = (entryState.query ?? '').trim();
  if (!query) return <RecentFoods entryState={entryState} />;
  const entries = parseFoodText(ownFoods, query);
  const hasAmounts = entries.length > 1 || /^\d/.test(query);
  return hasAmounts ? (
    <ParsedFoods entries={entries} entryState={entryState} />
  ) : (
    <SearchHits query={query} entryState={entryState} />
  );
}

/** Essen eintragen: suchen, frei schreiben oder Barcode scannen */
export function AddFoodPage({ view }: { view: ViewOf<'addFood'> }) {
  const entryState = getFoodEntryState(view);
  return (
    <main>
      <PageHeader title="Eintragen" backTo={{ page: 'foodDiary', date: view.date }} />
      <div className="search-row">
        <input
          value={view.query ?? ''}
          placeholder="z. B. 200 g Skyr, 1 Banane"
          aria-label="Schreiben oder suchen"
          autoComplete="off"
          onChange={event => updateView({ page: 'addFood', query: event.target.value })}
        />
        <IconButton
          icon="scan"
          label="Barcode scannen"
          onClick={() => goTo({ ...entryState, page: 'barcode' })}
        />
      </div>
      <Chips
        options={MEALS.map(meal => ({ value: meal, label: meal }))}
        value={view.meal ?? getMealForCurrentTime()}
        onChange={meal => updateView({ page: 'addFood', meal })}
      />
      <div>
        <Results entryState={entryState} />
      </div>
    </main>
  );
}
