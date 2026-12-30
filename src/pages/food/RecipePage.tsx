import type { ReactNode } from 'react';
import { Button, IconButton, TextButton } from '../../components/buttons';
import { CheckMark } from '../../components/CheckMark';
import { PageHeader, SectionTitle } from '../../components/layout';
import { NutritionStats } from '../../components/numbers';
import { findRecipe } from '../../domain/nutrition';
import { useWakeLock } from '../../hooks/useWakeLock';
import { openMealSheet } from '../../stores/mealSheet';
import { updateView, type ViewOf } from '../../stores/navigation';
import { formatNumber, pluralize } from '../../utils/format';

interface CheckableRowProps {
  isChecked: boolean;
  onToggle: () => void;
  number?: number;
  children: ReactNode;
  right?: ReactNode;
}

/** Zutat oder Schritt zum Abhaken */
const CheckableRow = ({ isChecked, onToggle, number, children, right }: CheckableRowProps) => (
  <button type="button" className="row" aria-pressed={isChecked} onClick={onToggle}>
    <CheckMark isChecked={isChecked} number={number} />
    <div>{children}</div>
    {right}
  </button>
);

/** Knopf, der das Display beim Kochen anlässt */
function WakeLockButton() {
  const { isSupported, isActive, toggle } = useWakeLock();
  if (!isSupported) return null;
  return (
    <TextButton aria-pressed={isActive} onClick={toggle}>
      {isActive ? 'Display bleibt an' : 'Display anlassen'}
    </TextButton>
  );
}

/** Kochansicht eines Rezepts */
export function RecipePage({ view }: { view: ViewOf<'recipe'> }) {
  const { recipeId, portions = 1, checkedIds = [] } = view;
  const recipe = findRecipe(recipeId);
  if (!recipe) return null;
  const { name, minutes, equipment, price, ingredients, seasoning, steps, tip } = recipe;

  const changePortions = (change: number) =>
    updateView({ page: 'recipe', portions: Math.max(1, portions + change) });

  const getCheckProps = (id: string) => ({
    isChecked: checkedIds.includes(id),
    onToggle: () =>
      updateView({
        page: 'recipe',
        checkedIds: checkedIds.includes(id)
          ? checkedIds.filter(checkedId => checkedId !== id)
          : [...checkedIds, id],
      }),
  });

  return (
    <main>
      <PageHeader title={name} backTo={{ page: 'recipes' }}>
        <TextButton onClick={() => openMealSheet(recipe)}>Hinzufügen</TextButton>
      </PageHeader>
      <NutritionStats {...recipe} />
      <p className="note">
        Pro Portion · {minutes} Minuten · {equipment}
        {price && ` · ca. ${formatNumber(price, 2)} €`}
      </p>

      <SectionTitle title="Zutaten">
        <IconButton
          icon="minus"
          label="Eine Portion weniger"
          disabled={portions < 2}
          onClick={() => changePortions(-1)}
        />
        <span className="number">{pluralize(portions, 'Portion', 'Portionen')}</span>
        <IconButton icon="plus" label="Eine Portion mehr" onClick={() => changePortions(1)} />
      </SectionTitle>
      <div className="list">
        {ingredients.map((ingredient, index) => (
          <CheckableRow
            key={index}
            {...getCheckProps(`ingredient-${index}`)}
            right={<span className="number">{formatNumber(ingredient.grams * portions, 0)} g</span>}
          >
            {ingredient.name}
          </CheckableRow>
        ))}
      </div>
      {seasoning && <p className="note">Dazu nach Geschmack: {seasoning}</p>}

      <SectionTitle title="Zubereitung">
        <WakeLockButton />
      </SectionTitle>
      <div className="list">
        {steps.map((step, index) => (
          <CheckableRow key={index} {...getCheckProps(`step-${index}`)} number={index + 1}>
            {step}
          </CheckableRow>
        ))}
      </div>
      {tip && (
        <p className="note">
          <b>Tipp:</b> {tip}
        </p>
      )}
      <Button className="centered-button" onClick={() => openMealSheet(recipe)}>
        Zu Mahlzeit hinzufügen
      </Button>
    </main>
  );
}
