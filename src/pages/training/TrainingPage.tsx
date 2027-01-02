import { IconButton, LinkRow, TextButton } from '../../components/buttons';
import { WeekSwitcher } from '../../components/DateSwitcher';
import { FileRow } from '../../components/FileRow';
import { Icon } from '../../components/Icon';
import { PageHeader, SectionTitle } from '../../components/layout';
import { getActivePlan, getPlanWeek } from '../../domain/training';
import { updateData, useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import type { IsoDate, TrainingPlan, TrainingUnit, Workout } from '../../types';
import { firstDayOfWeek, formatDate, today } from '../../utils/dates';
import { createId, pluralize } from '../../utils/format';
import { activatePlan } from './activatePlan';
import { importPlan } from './sharePlan';
import { startWorkout } from './startWorkout';
import { TrainingTabs } from './TrainingTabs';
import { WorkoutRow } from './WorkoutRow';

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
  isDone: boolean;
  onOpen: () => void;
}

function UnitRow({ unit, isNext, isDone, onOpen }: UnitRowProps) {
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
      {isDone && <DoneTag />}
      <IconButton icon="play" label={`${unit.name} starten`} onClick={() => startWorkout(unit)} />
    </div>
  );
}

const DoneTag = () => (
  <span className="tag done">
    <Icon name="check" />
    Erledigt
  </span>
);

/** Einheit in einer früheren Woche. Mit Training führt sie zur Zusammenfassung. */
function PastUnitRow({ unit, workout }: { unit: TrainingUnit; workout: Workout | undefined }) {
  if (!workout) {
    return (
      <div className="row">
        <div>
          <b>{unit.name}</b>
          <span className="muted">Nicht trainiert</span>
        </div>
      </div>
    );
  }
  return (
    <button
      type="button"
      className="row"
      onClick={() => goTo({ page: 'workoutSummary', workoutId: workout.id })}
    >
      <div>
        <b>{unit.name}</b>
        <span className="muted">
          {formatDate(workout.date, { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
      </div>
      <DoneTag />
      <Icon name="next" />
    </button>
  );
}

function PastWeek({ plan, monday }: { plan: TrainingPlan; monday: IsoDate }) {
  const { unitWorkouts, otherWorkouts } = getPlanWeek(useAppData(), monday);
  return (
    <>
      <SectionTitle title={plan.name} />
      <div className="list">
        {plan.units.map((unit, index) => (
          <PastUnitRow key={index} unit={unit} workout={unitWorkouts[index]} />
        ))}
        {plan.units.length === 0 && <p className="row muted">Noch keine Einheit im Plan.</p>}
      </div>
      {otherWorkouts.length > 0 && (
        <>
          <SectionTitle title="Außerdem trainiert" />
          <div className="list">
            {otherWorkouts.map(workout => (
              <WorkoutRow key={workout.id} workout={workout} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

function CurrentWeek({ plan }: { plan: TrainingPlan }) {
  const { unitWorkouts } = getPlanWeek(useAppData());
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
            isNext={index === unitWorkouts.indexOf(undefined)}
            isDone={Boolean(unitWorkouts[index])}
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

export function TrainingPage({ view }: { view: ViewOf<'training'> }) {
  const currentMonday = firstDayOfWeek(today());
  const { monday = currentMonday } = view;
  const data = useAppData();
  const activePlan = getActivePlan(data);
  const otherPlans = data.plans.filter(plan => plan !== activePlan);
  return (
    <main>
      <PageHeader title="Training" />
      <TrainingTabs value="training" />
      <WeekSwitcher
        monday={monday}
        onChange={newMonday =>
          updateView({ page: 'training', monday: newMonday < currentMonday ? newMonday : undefined })
        }
      />
      {activePlan &&
        (monday < currentMonday ? (
          <PastWeek plan={activePlan} monday={monday} />
        ) : (
          <CurrentWeek plan={activePlan} />
        ))}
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
