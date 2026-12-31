import { LinkRow, TextButton } from '../../components/buttons';
import { ExerciseRow } from '../../components/exerciseRows';
import { Icon } from '../../components/Icon';
import { PageHeader } from '../../components/layout';
import { Change } from '../../components/numbers';
import { RatingIcon } from '../../components/RatingButtons';
import { sumCardioMinutes } from '../../domain/cardio';
import { compareWithPrevious, formatPerformance, formatSets, NOTICEABLE_CHANGE } from '../../domain/training';
import { updateDataWithUndo, useAppData } from '../../stores/appData';
import { goTo, resetTo, type ViewOf } from '../../stores/navigation';
import type { Workout } from '../../types';
import { formatDate, LONG_DATE } from '../../utils/dates';
import { formatNumber } from '../../utils/format';

function deleteWorkout(workoutId: string) {
  resetTo({ page: 'training' });
  updateDataWithUndo('Training gelöscht.', data => {
    data.workouts = data.workouts.filter(workout => workout.id !== workoutId);
  });
}

function getHeadline(workout: Workout, comparisons: ReturnType<typeof compareWithPrevious>): string {
  const strengthComparisons = comparisons.filter(({ exercise }) => !exercise.intervals);
  if (!strengthComparisons.length) {
    return `${formatNumber(sumCardioMinutes(workout.exercises))} Minuten Kardio geschafft`;
  }
  if (!strengthComparisons.some(({ previous }) => previous)) return 'Erste Werte gespeichert';
  const improvedCount = strengthComparisons.filter(
    ({ change }) => change && change > NOTICEABLE_CHANGE,
  ).length;
  return `${improvedCount} von ${strengthComparisons.length} Übungen gesteigert`;
}

/** Ergebnis eines Trainings im Vergleich zum letzten Mal */
export function WorkoutSummaryPage({ view: { workoutId } }: { view: ViewOf<'workoutSummary'> }) {
  const { workouts } = useAppData();
  const workout = workouts.find(entry => entry.id === workoutId);
  if (!workout) return null;

  const comparisons = compareWithPrevious(workouts, workout);
  const hasStrength = comparisons.some(({ exercise }) => !exercise.intervals);
  const hasRating = Boolean(workout.rating) || workout.exercises.some(({ rating }) => rating);
  return (
    <main>
      <PageHeader title={workout.unit} backTo={{ page: 'training' }} />
      <p className="muted">
        {formatDate(workout.date, LONG_DATE)}
        {workout.durationMinutes && ` · ${workout.durationMinutes} Min.`}
      </p>
      <p className="headline summary-headline">
        {workout.rating && <RatingIcon rating={workout.rating} />}
        {getHeadline(workout, comparisons)}
      </p>
      <div className="list">
        {comparisons.map(({ exercise, previous, change }, index) => (
          <ExerciseRow
            key={index}
            name={exercise.name}
            right={
              <>
                {exercise.rating && <RatingIcon rating={exercise.rating} />}
                {/* Ohne Wert zeigt Change „neu“. Bei wiederholtem Kardio stimmt das nicht. */}
                {(change !== null || !previous) && <Change value={change} unit="%" />}
                <Icon name="next" />
              </>
            }
          >
            <span className="muted number">{formatPerformance(exercise)}</span>
            {exercise.warmUpSets && (
              <span className="muted number">Aufwärmen {formatSets(exercise.warmUpSets)}</span>
            )}
            {previous && <span className="muted number">Davor {formatPerformance(previous)}</span>}
          </ExerciseRow>
        ))}
      </div>
      <p className="note">
        Tipp auf eine Übung, um das Diagramm zu sehen.
        {hasStrength &&
          ' Verglichen wird das geschätzte Gewicht für eine Wiederholung aus deinem besten Satz.'}
      </p>
      <div className="list">
        <LinkRow
          title={hasRating ? 'Bewertung ändern' : 'Training bewerten'}
          onClick={() => goTo({ page: 'workoutFinished', workoutId })}
        />
      </div>
      <TextButton className="danger" onClick={() => deleteWorkout(workoutId)}>
        Training löschen
      </TextButton>
    </main>
  );
}
