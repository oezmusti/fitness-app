import { useState } from 'react';
import { TextButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { CARDIO_FIELDS, formatIntervals, getCardioFields } from '../../domain/cardio';
import { getLastPerformance } from '../../domain/training';
import { updateData, updateDataWithUndo, useAppData } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import type { CardioField, CurrentExercise, CurrentInterval } from '../../types';
import { classNames } from '../../utils/dom';
import { parseNumber } from '../../utils/format';
import { WorkoutExerciseHeader } from './WorkoutExerciseHeader';

/** Nummer, ein bis drei Felder und der Haken */
const getColumns = (fields: CardioField[]) => ({
  gridTemplateColumns: `32px repeat(${fields.length}, 1fr) 44px`,
});

interface IntervalRowProps {
  number: number;
  fields: CardioField[];
  interval: CurrentInterval;
  onChange: (change: Partial<CurrentInterval>) => void;
  /** Mit onRemove steht statt des Hakens ein Kreuz zum Entfernen. */
  onRemove?: () => void;
}

function IntervalRow({ number, fields, interval, onChange, onRemove }: IntervalRowProps) {
  const label = `Abschnitt ${number}`;
  const { isDone } = interval;
  const toggleDone = () => {
    if (!isDone && parseNumber(interval.minutes) <= 0) return showToast('Trag zuerst die Minuten ein.');
    onChange({ isDone: !isDone });
  };
  return (
    <div className={classNames('set', isDone && 'done')} style={getColumns(fields)}>
      <span className="muted number">{number}</span>
      {fields.map(field => (
        <input
          key={field}
          inputMode="decimal"
          aria-label={`${CARDIO_FIELDS[field].name}, ${label}`}
          placeholder="–"
          value={String(interval[field] ?? '').replace('.', ',')}
          onChange={event => onChange({ [field]: event.target.value })}
        />
      ))}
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
          className={classNames('icon-button check', isDone && 'active pop')}
          aria-pressed={isDone}
          aria-label={`${label} erledigt`}
          onClick={toggleDone}
        >
          <Icon name="check" />
        </button>
      )}
    </div>
  );
}

interface CardioSectionProps {
  exercise: CurrentExercise;
  exerciseIndex: number;
}

/** Eine Kardio-Übung im laufenden Training. Mehrere Abschnitte gehen zum Beispiel für Intervalle. */
export function CardioSection({ exercise, exerciseIndex }: CardioSectionProps) {
  const { name, targetReps, intervals = [] } = exercise;
  const { workouts } = useAppData();
  const [isRemoving, setIsRemoving] = useState(false);
  const fields = getCardioFields(name);
  const lastIntervals = getLastPerformance(workouts, name)?.intervals;

  const changeInterval = (index: number, change: Partial<CurrentInterval>) =>
    updateData(data => {
      const interval = data.currentWorkout?.exercises[exerciseIndex]?.intervals?.[index];
      if (interval) Object.assign(interval, change);
    });
  const addInterval = () =>
    updateData(data => {
      const lastInterval = intervals.at(-1) ?? { minutes: targetReps };
      data.currentWorkout?.exercises[exerciseIndex]?.intervals?.push({ ...lastInterval, isDone: false });
    });
  const removeInterval = (index: number) => {
    updateDataWithUndo('Abschnitt entfernt.', data => {
      data.currentWorkout?.exercises[exerciseIndex]?.intervals?.splice(index, 1);
    });
    if (intervals.length === 1) setIsRemoving(false);
  };

  return (
    <section className="workout-exercise">
      <WorkoutExerciseHeader name={name} exerciseIndex={exerciseIndex}>
        <span className="muted">Ziel {targetReps} Min.</span>
        {lastIntervals && <span className="muted number">Zuletzt {formatIntervals(lastIntervals)}</span>}
      </WorkoutExerciseHeader>
      <div className="set muted" style={getColumns(fields)} aria-hidden="true">
        <span>Nr.</span>
        {fields.map(field => (
          <span key={field}>{CARDIO_FIELDS[field].heading}</span>
        ))}
        <span />
      </div>
      {intervals.map((interval, index) => (
        <IntervalRow
          key={index}
          number={index + 1}
          fields={fields}
          interval={interval}
          onChange={change => changeInterval(index, change)}
          onRemove={isRemoving ? () => removeInterval(index) : undefined}
        />
      ))}
      <div className="set-actions">
        <TextButton aria-label="Abschnitt hinzufügen" onClick={addInterval}>
          + Abschnitt
        </TextButton>
        {intervals.length > 0 && (
          <TextButton onClick={() => setIsRemoving(!isRemoving)}>
            {isRemoving ? 'Fertig' : 'Entfernen'}
          </TextButton>
        )}
      </div>
    </section>
  );
}
