import { IconButton } from '../../components/buttons';
import { PageHeader } from '../../components/layout';
import { Chips } from '../../components/OptionButtons';
import { recipes } from '../../data/recipes';
import { matchesSearch, toSearchWords } from '../../domain/foodSearch';
import { openMealSheet } from '../../stores/mealSheet';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import type { Recipe } from '../../types';
import { FoodTabs } from './FoodTabs';

/** Der erste Buchstabe der Rezept-id bestimmt die Kategorie. */
const CATEGORIES = [
  { value: 'F', label: 'Frühstück' },
  { value: 'M', label: 'Mittag' },
  { value: 'A', label: 'Abend' },
  { value: 'C', label: 'Cheat' },
  { value: 'S', label: 'Snack' },
];

/** Eine Suche geht über alle Kategorien. */
function filterRecipes(search: string, category: string) {
  const searchWords = toSearchWords(search);
  if (!searchWords.length) return recipes.filter(recipe => recipe.id.startsWith(category));
  return recipes.filter(({ name, ingredients }) =>
    matchesSearch(searchWords, [name, ...ingredients.map(ingredient => ingredient.name)].join(' ')),
  );
}

const RecipeRow = ({ recipe }: { recipe: Recipe }) => (
  <div className="row">
    <button type="button" onClick={() => goTo({ page: 'recipe', recipeId: recipe.id })}>
      <b>{recipe.name}</b>
      <span className="muted number">
        {recipe.minutes} Min. · {recipe.kcal} kcal · {recipe.protein} g Protein
      </span>
    </button>
    <IconButton
      icon="plus"
      label={`${recipe.name} zu einer Mahlzeit hinzufügen`}
      onClick={() => openMealSheet(recipe)}
    />
  </div>
);

export function RecipesPage({ view }: { view: ViewOf<'recipes'> }) {
  const { search = '', category = 'F' } = view;
  const foundRecipes = filterRecipes(search, category);
  return (
    <main>
      <PageHeader title="Essen" />
      <FoodTabs view={view} />
      <input
        value={search}
        placeholder="Rezept oder Zutat suchen"
        aria-label="Rezept oder Zutat suchen"
        autoComplete="off"
        onChange={event => updateView({ page: 'recipes', search: event.target.value })}
      />
      <Chips
        options={CATEGORIES}
        value={search ? undefined : category}
        onChange={value => updateView({ page: 'recipes', category: value, search: '' })}
      />
      <div className="list">
        {foundRecipes.map(recipe => (
          <RecipeRow key={recipe.id} recipe={recipe} />
        ))}
      </div>
      {foundRecipes.length === 0 && <p className="note">Kein Rezept gefunden.</p>}
    </main>
  );
}
