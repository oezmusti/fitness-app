import { StarIcon } from '@phosphor-icons/react';
import { Button } from '../../components/buttons';
import { ExerciseThumbnail } from '../../components/ExerciseImage';
import { PageHeader, SectionTitle } from '../../components/layout';
import { RatingButtons } from '../../components/RatingButtons';
import { updateData, useAppData } from '../../stores/appData';
import { goTo, type ViewOf } from '../../stores/navigation';
import type { Rating, Workout } from '../../types';
import { pluralize } from '../../utils/format';

function updateWorkout(workoutId: string, change: (workout: Workout) => void) {
  updateData(data => {
    const workout = data.workouts.find(entry => entry.id === workoutId);
    if (workout) change(workout);
  });
}

const rateWorkout = (workoutId: string, rating: Rating | undefined) =>
  updateWorkout(workoutId, workout => {
    workout.rating = rating;
  });

const rateExercise = (workoutId: string, exerciseIndex: number, rating: Rating | undefined) =>
  updateWorkout(workoutId, workout => {
    const exercise = workout.exercises[exerciseIndex];
    if (exercise) exercise.rating = rating;
  });

/** Lob nach dem Training. Bewerten ist freiwillig und wird sofort gespeichert. */
export function WorkoutFinishedPage({ view: { workoutId } }: { view: ViewOf<'workoutFinished'> }) {
  const { workouts } = useAppData();
  const workout = workouts.find(entry => entry.id === workoutId);
  if (!workout) return null;

  const { unit, exercises, durationMinutes, rating } = workout;
  return (
    <main>
      <PageHeader title={unit} backTo={{ page: 'training' }} />
      <div className="praise">
        <StarIcon className="praise-star" size={96} weight="fill" aria-hidden="true" />
        <h2>Gut gemacht, weiter so!</h2>
        <p className="muted">
          {pluralize(exercises.length, 'Übung', 'Übungen')}
          {durationMinutes && ` in ${pluralize(durationMinutes, 'Minute', 'Minuten')}`} geschafft
        </p>
      </div>

      <SectionTitle title="Wie war dein Training?" />
      <div className="panel">
        <RatingButtons
          subject="Training"
          value={rating}
          onChange={newRating => rateWorkout(workoutId, newRating)}
        />
      </div>

      <SectionTitle title="Wie liefen die Übungen?" />
      <div className="list">
        {exercises.map((exercise, index) => (
          <div className="row" key={index}>
            <ExerciseThumbnail name={exercise.name} />
            <div>
              <b>{exercise.name}</b>
            </div>
            <RatingButtons
              isCompact
              subject={exercise.name}
              value={exercise.rating}
              onChange={newRating => rateExercise(workoutId, index, newRating)}
            />
          </div>
        ))}
      </div>
      <Button className="centered-button" onClick={() => goTo({ page: 'workoutSummary', workoutId })}>
        Weiter zum Ergebnis
      </Button>
    </main>
  );
}
