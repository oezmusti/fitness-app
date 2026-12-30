import { IconButton, LinkRow, TextButton } from '../../components/buttons';
import { FileRow } from '../../components/FileRow';
import { PageHeader, SectionTitle } from '../../components/layout';
import { getActivePlan, getNextUnitIndex } from '../../domain/training';
import { updateData, useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import type { TrainingPlan, TrainingUnit } from '../../types';
import { formatDate } from '../../utils/dates';
import { createId, pluralize } from '../../utils/format';
import { activatePlan } from './activatePlan';
import { importPlan } from './sharePlan';
import { startWorkout } from './startWorkout';
import { TrainingTabs } from './TrainingTabs';

function createPlan() {
  const plan: TrainingPlan = { id: createId(), name: 'Neuer Plan', units: [] };
  updateData(data => {
    data.plans.push(plan);
  });
  goTo({ page: 'plan', planId: plan.id });
}

interface UnitRowProps {
  unit: TrainingUnit;
  isNext: boolean;
  onOpen: () => void;
}

function UnitRow({ unit, isNext, onOpen }: UnitRowProps) {
  const { workouts } = useAppData();
  const lastWorkout = workouts.filter(workout => workout.unit === unit.name).at(-1);
  return (
    <div className="row">
      <button type="button" onClick={onOpen}>
        <b>{unit.name}</b>
        <span className="muted">
          {pluralize(unit.exercises.length, 'Übung', 'Übungen')}
          {lastWorkout && ` · zuletzt ${formatDate(lastWorkout.date)}`}
        </span>
      </button>
      {isNext && <span className="tag">Als Nächstes</span>}
      <IconButton icon="play" label={`${unit.name} starten`} onClick={() => startWorkout(unit)} />
    </div>
  );
}

function ActivePlanSection({ plan }: { plan: TrainingPlan }) {
  const nextUnitIndex = getNextUnitIndex(useAppData());
  return (
    <>
      <SectionTitle title={plan.name}>
        <TextButton onClick={() => goTo({ page: 'plan', planId: plan.id })}>Bearbeiten</TextButton>
      </SectionTitle>
      <div className="list">
        {plan.units.map((unit, index) => (
          <UnitRow
            key={index}
            unit={unit}
            isNext={index === nextUnitIndex}
            onOpen={() => goTo({ page: 'unit', planId: plan.id, unitIndex: index })}
          />
        ))}
        {plan.units.length === 0 && <p className="row muted">Noch keine Einheit im Plan.</p>}
        <LinkRow
          title="Heute anders trainieren"
          description="Gilt nur für heute"
          onClick={() => goTo({ page: 'todayOnly' })}
        />
      </div>
    </>
  );
}

const OtherPlanRow = ({ plan }: { plan: TrainingPlan }) => (
  <div className="row">
    <button type="button" onClick={() => goTo({ page: 'plan', planId: plan.id })}>
      <b>{plan.name}</b>
      <span className="muted">{plan.units.map(unit => unit.name).join(' · ') || 'Noch leer'}</span>
    </button>
    <TextButton onClick={() => activatePlan(plan)}>Aktivieren</TextButton>
  </div>
);

export function TrainingPage() {
  const data = useAppData();
  const activePlan = getActivePlan(data);
  const otherPlans = data.plans.filter(plan => plan !== activePlan);
  return (
    <main>
      <PageHeader title="Training" />
      <TrainingTabs value="training" />
      {activePlan && <ActivePlanSection plan={activePlan} />}
      <SectionTitle title="Weitere Pläne">
        <IconButton icon="plus" label="Neuer Plan" onClick={createPlan} />
      </SectionTitle>
      <div className="list">
        {otherPlans.map(plan => (
          <OtherPlanRow key={plan.id} plan={plan} />
        ))}
        {otherPlans.length === 0 && <p className="row muted">Kein weiterer Plan.</p>}
      </div>
      <div className="list">
        <FileRow
          title="Plan aus Datei laden"
          description="Zum Beispiel von einem Freund, kommt als weiterer Plan dazu"
          onSelect={importPlan}
        />
      </div>
    </main>
  );
}
