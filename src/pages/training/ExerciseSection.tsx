import { useState } from 'react';
import { IconButton, TextButton } from '../../components/buttons';
import { ExerciseThumbnail } from '../../components/ExerciseImage';
import { Icon } from '../../components/Icon';
import { createRest, getRestSeconds } from '../../domain/rest';
import {
  createCurrentSets,
  getLastSets,
  getLastWarmUpSets,
  shouldIncreaseWeight,
} from '../../domain/training';
import { updateData, updateDataWithUndo, useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { CurrentExercise, CurrentSet, PerformedSet } from '../../types';
import { classNames } from '../../utils/dom';
import { formatNumber, parseNumber } from '../../utils/format';

function formatLastSet(lastSet: PerformedSet | undefined) {
  if (!lastSet) return '–';
  return lastSet.kg ? `${formatNumber(lastSet.kg, 2)} × ${lastSet.reps}` : lastSet.reps;
}

interface SetRowProps {
  /** „Satz 1“ oder „Aufwärmsatz 1“, wird vorgelesen */
  label: string;
  number: number;
  set: CurrentSet;
  lastSet: PerformedSet | undefined;
  onChange: (change: Partial<CurrentSet>) => void;
  onToggleDone: () => void;
  /** Mit onRemove steht statt des Hakens ein Kreuz zum Entfernen. */
  onRemove?: () => void;
}

function SetRow({ label, number, set, lastSet, onChange, onToggleDone, onRemove }: SetRowProps) {
  const toggleDone = () => {
    if (!set.isDone && !parseNumber(set.reps)) return showToast('Trag zuerst die Wiederholungen ein.');
    onToggleDone();
  };
  return (
    <div className={classNames('set', set.isDone && 'done')}>
      {set.isWarmUp ? (
        <span className="warm-up" aria-hidden="true">
          W{number > 1 && number}
        </span>
      ) : (
        <span className="muted number">{number}</span>
      )}
      <span className="muted number">{formatLastSet(lastSet)}</span>
      <input
        inputMode="decimal"
        aria-label={`Kilo, ${label}`}
        placeholder="–"
        value={String(set.kg).replace('.', ',')}
        onChange={event => onChange({ kg: event.target.value })}
      />
      <input
        inputMode="numeric"
        aria-label={`Wiederholungen, ${label}`}
        placeholder="–"
        value={set.reps}
        onChange={event => onChange({ reps: event.target.value })}
      />
      {onRemove ? (
        <button
          type="button"
          className="icon-button remove-set"
          aria-label={`${label} entfernen`}
          onClick={onRemove}
        >
          <Icon name="close" />
        </button>
      ) : (
        <button
          type="button"
          className={classNames('icon-button check', set.isDone && 'active pop')}
          aria-pressed={set.isDone}
          aria-label={`${label} erledigt`}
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

/** Eine Übung im laufenden Training mit ihren Sätzen */
export function ExerciseSection({ exercise, exerciseIndex }: ExerciseSectionProps) {
  const { name, targetReps, sets } = exercise;
  const { workouts } = useAppData();
  const [isRemoving, setIsRemoving] = useState(false);
  const lastSets = getLastSets(workouts, name);
  const lastWarmUpSets = getLastWarmUpSets(workouts, name);
  // Aufwärmsätze stehen immer vor den Arbeitssätzen
  const warmUpCount = sets.filter(set => set.isWarmUp).length;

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
      const { kg = '', reps = '' } = currentSets.findLast(set => !set.isWarmUp) ?? {};
      currentSets.push({ kg, reps, isDone: false });
    });
  const addWarmUpSet = () =>
    updateSets(currentSets => {
      const [newSet] = createCurrentSets(workouts, name, 0, 1);
      if (newSet) currentSets.splice(warmUpCount, 0, newSet);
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
      {sets.map((set, index) => {
        const number = set.isWarmUp ? index + 1 : index - warmUpCount + 1;
        return (
          <SetRow
            key={index}
            label={`${set.isWarmUp ? 'Aufwärmsatz' : 'Satz'} ${number}`}
            number={number}
            set={set}
            lastSet={(set.isWarmUp ? lastWarmUpSets : lastSets)?.[number - 1]}
            onChange={change => changeSet(index, change)}
            onToggleDone={() => toggleSetDone(index)}
            onRemove={isRemoving ? () => removeSet(index) : undefined}
          />
        );
      })}
      <div className="set-actions">
        <TextButton aria-label="Satz hinzufügen" onClick={addSet}>
          + Satz
        </TextButton>
        <TextButton aria-label="Aufwärmsatz hinzufügen" onClick={addWarmUpSet}>
          + Aufwärmsatz
        </TextButton>
        {sets.length > 0 && (
          <TextButton onClick={() => setIsRemoving(!isRemoving)}>
            {isRemoving ? 'Fertig' : 'Entfernen'}
          </TextButton>
        )}
      </div>
    </section>
  );
}
