import { ExerciseAnimation } from '../../components/ExerciseImage';
import { PageHeader, SectionTitle } from '../../components/layout';
import { LineChart } from '../../components/LineChart';
import { MuscleFigure } from '../../components/MuscleFigure';
import { findExercise } from '../../domain/exercises';
import { getExerciseHistory, getStrengthUnit } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import type { ViewOf } from '../../stores/navigation';

/** Anleitung, Muskeln und Verlauf einer Übung */
export function ExercisePage({ view: { exerciseName } }: { view: ViewOf<'exercise'> }) {
  const { workouts } = useAppData();
  const exercise = findExercise(exerciseName);
  return (
    <main>
      <PageHeader title={exerciseName} backTo={{ page: 'exercises' }} />
      {exercise && <ExerciseAnimation exercise={exercise} />}
      {exercise?.showsSimilarExercise && (
        <p className="note">Das Bild zeigt eine ähnliche Übung. Es gilt die Beschreibung.</p>
      )}
      <MuscleFigure exerciseNames={[exerciseName]} />
      <SectionTitle title="Verlauf" />
      <div className="panel">
        <LineChart points={getExerciseHistory(workouts, exerciseName)} unit={getStrengthUnit(exerciseName)} />
      </div>
      {exercise && (
        <>
          <SectionTitle title="So geht’s" />
          <p className="panel">{exercise.instructions}</p>
          <SectionTitle title="Achte auf" />
          <p className="panel">{exercise.hint}</p>
        </>
      )}
    </main>
  );
}
