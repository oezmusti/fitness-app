import { Button, TextButton } from '../../components/buttons';
import { PlannedExerciseList } from '../../components/exerciseRows';
import { SectionTitle } from '../../components/layout';
import { getActivePlan, getNextUnitIndex } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { today } from '../../utils/dates';
import { startWorkout } from '../training/startWorkout';

export function NextTrainingSection() {
  const data = useAppData();
  const { currentWorkout, workouts } = data;

  if (currentWorkout) {
    return (
      <SectionTitle title={`${currentWorkout.unit} läuft noch`}>
        <Button onClick={() => goTo({ page: 'workout' })}>Fortsetzen</Button>
      </SectionTitle>
    );
  }

  const units = getActivePlan(data)?.units ?? [];
  const nextUnit = units[getNextUnitIndex(data)];
  const isWeekDone = units.length > 0 && !nextUnit;
  const finishedToday = workouts.filter(workout => workout.date === today()).at(-1);
  return (
    <>
      <SectionTitle title={nextUnit?.name ?? (isWeekDone ? 'Woche geschafft' : 'Noch keine Einheit')}>
        {nextUnit ? (
          <Button onClick={() => startWorkout(nextUnit)}>Starten</Button>
        ) : (
          <TextButton onClick={() => goTo({ page: 'training' })}>Zum Plan</TextButton>
        )}
      </SectionTitle>
      {isWeekDone && (
        <p className="muted">Alle Einheiten sind erledigt. Am Montag beginnt dein Plan von vorne.</p>
      )}
      {finishedToday && nextUnit && (
        <p className="muted">{finishedToday.unit} ist heute erledigt. Das hier kommt als Nächstes.</p>
      )}
      {nextUnit && <PlannedExerciseList exercises={nextUnit.exercises} />}
      <TextButton className="centered-link" onClick={() => goTo({ page: 'todayOnly' })}>
        Heute anders trainieren
      </TextButton>
    </>
  );
}
