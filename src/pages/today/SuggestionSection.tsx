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
import { formatNumber, toPercent } from '../../utils/format';
import { ProgressBar } from '../../components/numbers';

function MacroRow({ label, eaten, goal }: { label: string; eaten: number; goal: number }) {
  return (
    <div>
      <span>{label}</span>
      <span className="muted number">
        {formatNumber(eaten, 0)} / {formatNumber(goal, 0)} g
      </span>
      <ProgressBar percent={toPercent(eaten, goal)} />
    </div>
  );
}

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
        <div className="sugestion-nutrition">
          <MacroRow label="Kalorien" eaten={sum.kcal} goal={data.dailyGoal.kcal} />
          <MacroRow label="Protein" eaten={sum.protein} goal={data.dailyGoal.protein} />
        </div>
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
    </>
  );
}
