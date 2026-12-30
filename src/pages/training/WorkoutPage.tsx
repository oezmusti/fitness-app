import { useState } from 'react';
import { IconButton, LinkRow, TextButton } from '../../components/buttons';
import { ExerciseThumbnail } from '../../components/ExerciseImage';
import { Icon } from '../../components/Icon';
import { PageHeader } from '../../components/layout';
import { ReorderList } from '../../components/ReorderList';
import { createRest, getRestSeconds } from '../../domain/rest';
import { getDurationMinutes, getLastSets, shouldIncreaseWeight } from '../../domain/training';
import { getData, updateData, updateDataWithUndo, useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { CurrentExercise, CurrentSet, PerformedSet, Workout } from '../../types';
import { today } from '../../utils/dates';
import { classNames } from '../../utils/dom';
import { createId, formatNumber, moveEntry, parseNumber, pluralize } from '../../utils/format';
import { WorkoutDuration } from './WorkoutDuration';

/** Speichert das Training. Es zählen nur abgehakte Sätze mit Wiederholungen. */
function finishWorkout() {
  const { currentWorkout } = getData();
  if (!currentWorkout) return;
  const exercises = currentWorkout.exercises
    .map(({ name, sets }) => ({
      name,
      sets: sets
        .filter(set => set.isDone && parseNumber(set.reps))
        .map(({ kg, reps }) => ({ kg: parseNumber(kg), reps: parseNumber(reps) })),
    }))
    .filter(({ sets }) => sets.length > 0);
  if (!exercises.length) return showToast('Hak zuerst mindestens einen Satz ab.');

  const durationMinutes = getDurationMinutes(currentWorkout.startedAt, Date.now());
  const workout: Workout = {
    id: createId(),
    date: today(),
    unit: currentWorkout.unit,
    exercises,
    ...(durationMinutes && { durationMinutes }),
  };
  goTo({ page: 'workoutSummary', workoutId: workout.id });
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

function formatLastSet(lastSet: PerformedSet | undefined) {
  if (!lastSet) return '–';
  return lastSet.kg ? `${formatNumber(lastSet.kg, 2)} × ${lastSet.reps}` : lastSet.reps;
}

interface SetRowProps {
  number: number;
  set: CurrentSet;
  lastSet: PerformedSet | undefined;
  onChange: (change: Partial<CurrentSet>) => void;
  onToggleDone: () => void;
  /** Mit onRemove steht statt des Hakens ein Kreuz zum Entfernen. */
  onRemove?: () => void;
}

function SetRow({ number, set, lastSet, onChange, onToggleDone, onRemove }: SetRowProps) {
  const toggleDone = () => {
    if (!set.isDone && !parseNumber(set.reps)) return showToast('Trag zuerst die Wiederholungen ein.');
    onToggleDone();
  };
  return (
    <div className={classNames('set', set.isDone && 'done')}>
      <span className="muted number">{number}</span>
      <span className="muted number">{formatLastSet(lastSet)}</span>
      <input
        inputMode="decimal"
        aria-label={`Kilo, Satz ${number}`}
        placeholder="–"
        value={String(set.kg).replace('.', ',')}
        onChange={event => onChange({ kg: event.target.value })}
      />
      <input
        inputMode="numeric"
        aria-label={`Wiederholungen, Satz ${number}`}
        placeholder="–"
        value={set.reps}
        onChange={event => onChange({ reps: event.target.value })}
      />
      {onRemove ? (
        <button
          type="button"
          className="icon-button remove-set"
          aria-label={`Satz ${number} entfernen`}
          onClick={onRemove}
        >
          <Icon name="close" />
        </button>
      ) : (
        <button
          type="button"
          className={classNames('icon-button check', set.isDone && 'active pop')}
          aria-pressed={set.isDone}
          aria-label={`Satz ${number} erledigt`}
          onClick={toggleDone}
        >
          <Icon name="check" />
        </button>
      )}
    </div>
  );
}

interface ExerciseSectionProps {
  exercise: CurrentExercise;
  exerciseIndex: number;
}

function ExerciseSection({ exercise, exerciseIndex }: ExerciseSectionProps) {
  const { name, targetReps, sets } = exercise;
  const { workouts } = useAppData();
  const [isRemoving, setIsRemoving] = useState(false);
  const lastSets = getLastSets(workouts, name);

  const updateSets = (change: (sets: CurrentSet[]) => void) =>
    updateData(data => {
      const currentExercise = data.currentWorkout?.exercises[exerciseIndex];
      if (currentExercise) change(currentExercise.sets);
    });
  const changeSet = (setIndex: number, change: Partial<CurrentSet>) =>
    updateSets(currentSets => {
      const set = currentSets[setIndex];
      if (set) Object.assign(set, change);
    });
  /** Ein abgehakter Satz startet die Pause, ein zurückgenommener beendet sie. */
  const toggleSetDone = (setIndex: number) =>
    updateData(data => {
      const { currentWorkout } = data;
      const set = currentWorkout?.exercises[exerciseIndex]?.sets[setIndex];
      if (!currentWorkout || !set) return;
      set.isDone = !set.isDone;
      currentWorkout.rest = set.isDone ? createRest(getRestSeconds(data), Date.now()) : undefined;
    });
  const addSet = () =>
    updateSets(currentSets => {
      const { kg = '', reps = '' } = currentSets.at(-1) ?? {};
      currentSets.push({ kg, reps, isDone: false });
    });
  const removeSet = (setIndex: number) => {
    updateDataWithUndo('Satz entfernt.', data => {
      data.currentWorkout?.exercises[exerciseIndex]?.sets.splice(setIndex, 1);
    });
    if (sets.length === 1) setIsRemoving(false);
  };

  return (
    <section className="workout-exercise">
      <div className="row">
        <button
          type="button"
          className="thumbnail-button"
          aria-label={`Anleitung für ${name}`}
          onClick={() => goTo({ page: 'exercise', exerciseName: name })}
        >
          <ExerciseThumbnail name={name} />
        </button>
        <div>
          <b>{name}</b>
          <span className="muted">
            Ziel {targetReps} Wdh.
            {shouldIncreaseWeight(targetReps, lastSets) && (
              <>
                {' '}
                · <span className="positive">mehr Gewicht probieren</span>
              </>
            )}
          </span>
        </div>
        <IconButton
          icon="swap"
          label={`${name} tauschen`}
          onClick={() =>
            goTo({ page: 'exercisePicker', purpose: { type: 'swap', exerciseIndex }, selectedNames: [] })
          }
        />
      </div>
      <div className="set muted" aria-hidden="true">
        <span>Satz</span>
        <span>Zuletzt</span>
        <span>kg</span>
        <span>Wdh.</span>
        <span />
      </div>
      {sets.map((set, index) => (
        <SetRow
          key={index}
          number={index + 1}
          set={set}
          lastSet={lastSets?.[index]}
          onChange={change => changeSet(index, change)}
          onToggleDone={() => toggleSetDone(index)}
          onRemove={isRemoving ? () => removeSet(index) : undefined}
        />
      ))}
      <div className="set-actions">
        <TextButton onClick={addSet}>Satz hinzufügen</TextButton>
        {sets.length > 0 && (
          <TextButton onClick={() => setIsRemoving(!isRemoving)}>
            {isRemoving ? 'Fertig' : 'Satz entfernen'}
          </TextButton>
        )}
      </div>
    </section>
  );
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
      <p className="spaced">Training wirklich verwerfen? Die eingetragenen Sätze gehen verloren.</p>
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
  if (!currentWorkout) return null;
  const { unit, startedAt, exercises } = currentWorkout;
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
        <TextButton onClick={finishWorkout}>Beenden</TextButton>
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
        exercises.map((exercise, index) => (
          <ExerciseSection key={index} exercise={exercise} exerciseIndex={index} />
        ))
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
    </main>
  );
}
