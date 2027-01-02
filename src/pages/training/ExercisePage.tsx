import { TextButton } from '../../components/buttons';
import { ExerciseAnimation } from '../../components/ExerciseImage';
import { PageHeader, SectionTitle } from '../../components/layout';
import { LineChart } from '../../components/LineChart';
import { MuscleFigure } from '../../components/MuscleFigure';
import { findExercise, isOwnExercise } from '../../domain/exercises';
import { getExerciseHistory, getHistoryUnit } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import { goTo, type ViewOf } from '../../stores/navigation';

/** Anleitung, Muskeln und Verlauf einer Übung */
export function ExercisePage({ view: { exerciseName } }: { view: ViewOf<'exercise'> }) {
  const { workouts } = useAppData();
  const exercise = findExercise(exerciseName);
  return (
    <main>
      <PageHeader title={exerciseName} backTo={{ page: 'exercises' }}>
        {isOwnExercise(exerciseName) && (
          <TextButton onClick={() => goTo({ page: 'ownExercise', exerciseName })}>Bearbeiten</TextButton>
        )}
      </PageHeader>
      {exercise && <ExerciseAnimation exercise={exercise} />}
      {exercise?.showsSimilarExercise && (
        <p className="note">Das Bild zeigt eine ähnliche Übung. Es gilt die Beschreibung.</p>
      )}
      <MuscleFigure exerciseNames={[exerciseName]} />
      <SectionTitle title="Verlauf" />
      <div className="panel">
        <LineChart points={getExerciseHistory(workouts, exerciseName)} unit={getHistoryUnit(exerciseName)} />
      </div>
      {exercise?.instructions && (
        <>
          <SectionTitle title="So geht’s" />
          <p className="panel">{exercise.instructions}</p>
        </>
      )}
      {exercise?.hint && (
        <>
          <SectionTitle title="Achte auf" />
          <p className="panel">{exercise.hint}</p>
        </>
      )}
    </main>
  );
}
