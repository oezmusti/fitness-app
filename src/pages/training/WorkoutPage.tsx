import { useCallback, useState } from 'react';
import { Button, LinkRow, TextButton } from '../../components/buttons';
import { PageHeader } from '../../components/layout';
import { ReorderList } from '../../components/ReorderList';
import { Sheet } from '../../components/Sheet';
import { getDurationMinutes, getPerformedExercises } from '../../domain/training';
import { getData, updateData, useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { Workout } from '../../types';
import { today } from '../../utils/dates';
import { createId, moveEntry, pluralize } from '../../utils/format';
import { CardioSection } from './CardioSection';
import { ExerciseSection } from './ExerciseSection';
import { WorkoutDuration } from './WorkoutDuration';

/** Speichert das Training. Es zählen nur abgehakte Sätze mit Wiederholungen und Kardio-Abschnitte mit Minuten. */
function finishWorkout() {
  const { currentWorkout } = getData();
  if (!currentWorkout) return;
  const exercises = getPerformedExercises(currentWorkout.exercises);
  if (!exercises.length) return;

  const durationMinutes = getDurationMinutes(currentWorkout.startedAt, Date.now());
  const workout: Workout = {
    id: createId(),
    date: today(),
    unit: currentWorkout.unit,
    exercises,
    ...(durationMinutes && { durationMinutes }),
  };
  goTo({ page: 'workoutFinished', workoutId: workout.id });
  updateData(data => {
    data.workouts.push(workout);
    data.currentWorkout = null;
  });
}

function discardWorkout() {
  goTo({ page: 'today' });
  updateData(data => {
    data.currentWorkout = null;
  });
}

function DiscardSection() {
  const [isAsking, setIsAsking] = useState(false);
  if (!isAsking) {
    return (
      <TextButton className="danger" onClick={() => setIsAsking(true)}>
        Training verwerfen
      </TextButton>
    );
  }
  return (
    <>
      <p className="spaced">Training wirklich verwerfen? Deine Eingaben gehen verloren.</p>
      <div className="split-row">
        <TextButton onClick={() => setIsAsking(false)}>Weitermachen</TextButton>
        <TextButton className="danger" onClick={discardWorkout}>
          Verwerfen
        </TextButton>
      </div>
    </>
  );
}

/** Die geänderte Reihenfolge gilt nur für dieses Training, der Plan bleibt gleich. */
const moveExercise = (fromIndex: number, toIndex: number) =>
  updateData(data => {
    if (data.currentWorkout) moveEntry(data.currentWorkout.exercises, fromIndex, toIndex);
  });

/** Laufendes Training */
export function WorkoutPage() {
  const { currentWorkout } = useAppData();
  const [isReordering, setIsReordering] = useState(false);
  const [isAskingToFinish, setIsAskingToFinish] = useState(false);
  const closeFinishSheet = useCallback(() => setIsAskingToFinish(false), []);
  if (!currentWorkout) return null;
  const { unit, startedAt, exercises } = currentWorkout;
  const askToFinish = () => {
    if (!getPerformedExercises(exercises).length) {
      return showToast('Hak zuerst mindestens einen Arbeitssatz oder Kardio-Abschnitt ab.');
    }
    setIsAskingToFinish(true);
  };
  return (
    <main>
      <PageHeader
        title={
          <>
            {unit}
            {startedAt && <WorkoutDuration startedAt={startedAt} />}
          </>
        }
        backTo={{ page: 'today' }}
      >
        <TextButton onClick={askToFinish}>Beenden</TextButton>
      </PageHeader>
      {exercises.length > 1 && (
        <div className="split-row">
          <span className="muted">{pluralize(exercises.length, 'Übung', 'Übungen')}</span>
          <TextButton onClick={() => setIsReordering(!isReordering)}>
            {isReordering ? 'Fertig' : 'Reihenfolge ändern'}
          </TextButton>
        </div>
      )}
      {isReordering ? (
        <ReorderList exerciseNames={exercises.map(exercise => exercise.name)} onMove={moveExercise} />
      ) : (
        exercises.map((exercise, index) => {
          const Section = exercise.intervals ? CardioSection : ExerciseSection;
          return <Section key={index} exercise={exercise} exerciseIndex={index} />;
        })
      )}
      <div className="list spaced">
        <LinkRow
          title="Übung hinzufügen"
          icon="plus"
          onClick={() =>
            goTo({ page: 'exercisePicker', purpose: { type: 'currentWorkout' }, selectedNames: [] })
          }
        />
      </div>
      <DiscardSection />
      <Sheet label="Training beenden" isOpen={isAskingToFinish} onClose={closeFinishSheet}>
        <h2>Training wirklich beenden?</h2>
        <p className="muted">Gespeichert wird nur, was du abgehakt hast.</p>
        <div className="split-row">
          <TextButton onClick={closeFinishSheet}>Weitermachen</TextButton>
          <Button onClick={finishWorkout}>Beenden</Button>
        </div>
      </Sheet>
    </main>
  );
}
