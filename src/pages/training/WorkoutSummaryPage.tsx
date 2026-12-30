import { TextButton } from '../../components/buttons';
import { ExerciseRow } from '../../components/exerciseRows';
import { Icon } from '../../components/Icon';
import { PageHeader } from '../../components/layout';
import { Change } from '../../components/numbers';
import { compareWithPrevious, formatSets, NOTICEABLE_CHANGE } from '../../domain/training';
import { updateDataWithUndo, useAppData } from '../../stores/appData';
import { resetTo, type ViewOf } from '../../stores/navigation';
import { formatDate, LONG_DATE } from '../../utils/dates';

function deleteWorkout(workoutId: string) {
  resetTo({ page: 'training' });
  updateDataWithUndo('Training gelöscht.', data => {
    data.workouts = data.workouts.filter(workout => workout.id !== workoutId);
  });
}

/** Ergebnis eines Trainings im Vergleich zum letzten Mal */
export function WorkoutSummaryPage({ view: { workoutId } }: { view: ViewOf<'workoutSummary'> }) {
  const { workouts } = useAppData();
  const workout = workouts.find(entry => entry.id === workoutId);
  if (!workout) return null;

  const comparisons = compareWithPrevious(workouts, workout);
  const hasComparison = comparisons.some(({ previousSets }) => previousSets);
  const improvedCount = comparisons.filter(({ change }) => change && change > NOTICEABLE_CHANGE).length;
  return (
    <main>
      <PageHeader title={workout.unit} backTo={{ page: 'training' }} />
      <p className="muted">
        {formatDate(workout.date, LONG_DATE)}
        {workout.durationMinutes && ` · ${workout.durationMinutes} Min.`}
      </p>
      <p className="headline">
        {hasComparison
          ? `${improvedCount} von ${comparisons.length} Übungen gesteigert`
          : 'Erste Werte gespeichert'}
      </p>
      <div className="list">
        {comparisons.map(({ name, sets, warmUpSets, previousSets, change }, index) => (
          <ExerciseRow
            key={index}
            name={name}
            right={
              <>
                <Change value={change} unit="%" />
                <Icon name="next" />
              </>
            }
          >
            <span className="muted number">{formatSets(sets)}</span>
            {warmUpSets && <span className="muted number">Aufwärmen {formatSets(warmUpSets)}</span>}
            {previousSets && <span className="muted number">Davor {formatSets(previousSets)}</span>}
          </ExerciseRow>
        ))}
      </div>
      <p className="note">
        Tipp auf eine Übung, um das Diagramm zu sehen. Verglichen wird das geschätzte Gewicht für eine
        Wiederholung aus deinem besten Satz.
      </p>
      <TextButton className="danger" onClick={() => deleteWorkout(workoutId)}>
        Training löschen
      </TextButton>
    </main>
  );
}
