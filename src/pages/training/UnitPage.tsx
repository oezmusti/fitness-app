import { Button, TextButton } from '../../components/buttons';
import { PlannedExerciseList } from '../../components/exerciseRows';
import { PageHeader } from '../../components/layout';
import { MuscleFigure } from '../../components/MuscleFigure';
import { countSets, findPlan } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import { goTo, type ViewOf } from '../../stores/navigation';
import { pluralize } from '../../utils/format';
import { startWorkout } from './startWorkout';

export function UnitPage({ view: { planId, unitIndex } }: { view: ViewOf<'unit'> }) {
  const unit = findPlan(useAppData(), planId)?.units[unitIndex];
  if (!unit) return null;
  const { name, exercises } = unit;
  return (
    <main>
      <PageHeader title={name} backTo={{ page: 'training' }}>
        <TextButton onClick={() => goTo({ page: 'plan', planId })}>Bearbeiten</TextButton>
      </PageHeader>
      <div className="split-row">
        <p className="muted">
          {pluralize(exercises.length, 'Übung', 'Übungen')} · {countSets(exercises)} Sätze
        </p>
        {exercises.length > 0 && <Button onClick={() => startWorkout(unit)}>Starten</Button>}
      </div>
      <MuscleFigure exerciseNames={exercises.map(exercise => exercise.name)} />
      <PlannedExerciseList exercises={exercises} />
    </main>
  );
}
