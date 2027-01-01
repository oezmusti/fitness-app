import { IconButton } from '../../components/buttons';
import { CountUp } from '../../components/CountUp';
import { SectionTitle } from '../../components/layout';
import { ProgressBar } from '../../components/numbers';
import { getEntriesOfDay, getMacroGoals, getMealForCurrentTime, sumNutrition } from '../../domain/nutrition';
import { useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { today } from '../../utils/dates';
import { formatNumber, toPercent } from '../../utils/format';

const RING_RADIUS = 44;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

/** Kreis, der sich mit den gegessenen Kalorien füllt */
function CalorieRing({ eaten, goal }: { eaten: number; goal: number }) {
  const filledLength = (RING_LENGTH * toPercent(eaten, goal)) / 100;
  const circle = { cx: 50, cy: 50, r: RING_RADIUS };
  return (
    <div className="calorie-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle {...circle} />
        {eaten > 0 && (
          <circle {...circle} className="filled" strokeDasharray={`${filledLength} ${RING_LENGTH}`} />
        )}
      </svg>
      <div>
        <b className="number">
          <CountUp value={Math.abs(goal - eaten)} />
        </b>
        <span>{eaten > goal ? 'kcal drüber' : 'kcal übrig'}</span>
      </div>
    </div>
  );
}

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

export function NutritionSection() {
  const { foodLog, dailyGoal } = useAppData();
  const eaten = sumNutrition(getEntriesOfDay(foodLog, today()));
  const goals = getMacroGoals(dailyGoal);
  return (
    <>
      <SectionTitle title="Ernährung">
        <IconButton
          icon="plus"
          label="Essen eintragen"
          onClick={() => goTo({ page: 'addFood', meal: getMealForCurrentTime() })}
        />
      </SectionTitle>
      <section className="panel panel-gradient">
        <div className="nutrition-overview">
          <CalorieRing eaten={eaten.kcal} goal={dailyGoal.kcal} />
          <div className="macros">
            <MacroRow label="Protein" eaten={eaten.protein} goal={goals.protein} />
            <MacroRow label="Kohlenhydrate" eaten={eaten.carbs} goal={goals.carbs} />
            <MacroRow label="Fett" eaten={eaten.fat} goal={goals.fat} />
          </div>
        </div>
      </section>
    </>
  );
}
