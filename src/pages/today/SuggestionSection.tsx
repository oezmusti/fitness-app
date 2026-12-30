import { useLayoutEffect } from 'react';
import { IconButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { SectionTitle } from '../../components/layout';
import { getEntriesOfDay, sumNutrition } from '../../domain/nutrition';
import { createSuggestion, getSuggestedRecipes } from '../../domain/suggestions';
import { updateData, useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import type { Meal } from '../../types';
import { today } from '../../utils/dates';
import { formatNumber } from '../../utils/format';

/** Ohne Mahlzeit werden alle Vorschläge neu gewürfelt. */
const rollSuggestion = (meal?: Meal) =>
  updateData(data => {
    data.suggestion = createSuggestion(data, meal);
  });

/** Zufällige Rezeptideen für heute */
export function SuggestionSection() {
  const data = useAppData();
  const suggestions = getSuggestedRecipes(data);
  const needsNewSuggestion = !suggestions;

  // Jeden Tag gibt es neue Vorschläge
  useLayoutEffect(() => {
    if (needsNewSuggestion) rollSuggestion();
  }, [needsNewSuggestion]);

  if (!suggestions) return null;
  const sum = sumNutrition(suggestions.map(({ recipe }) => recipe));
  const eatenNames = getEntriesOfDay(data.foodLog, today()).map(entry => entry.name);
  return (
    <>
      <SectionTitle title="Ideen für heute">
        <IconButton icon="dice" label="Alle drei neu würfeln" onClick={() => rollSuggestion()} />
      </SectionTitle>
      <div className="list">
        {suggestions.map(({ meal, recipe }) => (
          <div className="row" key={meal}>
            <button type="button" onClick={() => goTo({ page: 'recipe', recipeId: recipe.id })}>
              <b>{recipe.name}</b>
              <span className="muted number">
                {meal} · {recipe.kcal} kcal · {recipe.protein} g Protein
              </span>
            </button>
            {eatenNames.includes(recipe.name) ? (
              <span className="icon-button positive" role="img" aria-label="Schon gegessen">
                <Icon name="check" />
              </span>
            ) : (
              <IconButton
                icon="dice"
                label={`${meal} neu würfeln`}
                isQuiet
                onClick={() => rollSuggestion(meal)}
              />
            )}
          </div>
        ))}
      </div>
      <p className="note">
        Zusammen {formatNumber(sum.kcal, 0)} kcal und {formatNumber(sum.protein, 0)} g Protein. Nur
        Vorschläge, nichts davon ist Pflicht.
      </p>
    </>
  );
}
