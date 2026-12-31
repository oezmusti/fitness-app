/* Übungen in Listen */
import type { ReactNode } from 'react';
import { getMuscleLoads, SUPPORTING, TRAINED_DIRECTLY } from '../domain/exercises';
import { formatPerformance, formatTarget, getLastPerformance } from '../domain/training';
import { useAppData } from '../stores/appData';
import { goTo } from '../stores/navigation';
import type { PlannedExercise } from '../types';
import { ExerciseThumbnail } from './ExerciseImage';

/** Trainierte Muskeln als Text, die direkt trainierten hervorgehoben */
export function MuscleSummary({ exerciseName }: { exerciseName: string }) {
  const loads = getMuscleLoads(exerciseName);
  const getNames = (load: number) => loads.filter(entry => entry[1] === load).map(([muscle]) => muscle);
  const supporting = getNames(SUPPORTING);
  return (
    <span className="muted">
      <span className="main-muscles">{getNames(TRAINED_DIRECTLY).join(', ')}</span>
      {supporting.length > 0 && ` · ${supporting.join(', ')}`}
    </span>
  );
}

interface ExerciseRowProps {
  name: string;
  /** Text unter dem Namen */
  children: ReactNode;
  /** Zusatz am rechten Rand */
  right?: ReactNode;
  isSelected?: boolean;
  onClick?: () => void;
}

/** Zeile mit Bild und Name. Ohne onClick öffnet sie die Anleitung. */
export const ExerciseRow = ({ name, children, right, isSelected, onClick }: ExerciseRowProps) => (
  <button
    type="button"
    className="row"
    aria-pressed={isSelected}
    onClick={onClick ?? (() => goTo({ page: 'exercise', exerciseName: name }))}
  >
    <ExerciseThumbnail name={name} />
    <div>
      <b>{name}</b>
      {children}
    </div>
    {right}
  </button>
);

/** Übungen einer Einheit mit Ziel und letzten Werten */
export function PlannedExerciseList({ exercises }: { exercises: PlannedExercise[] }) {
  const { workouts } = useAppData();
  return (
    <div className="list">
      {exercises.map((exercise, index) => {
        const { name, warmUpSets } = exercise;
        const lastPerformance = getLastPerformance(workouts, name);
        return (
          <ExerciseRow
            key={index}
            name={name}
            right={<span className="muted number">{formatTarget(exercise)}</span>}
          >
            <MuscleSummary exerciseName={name} />
            {warmUpSets && <span className="warm-up">Mit Aufwärmsatz</span>}
            {lastPerformance && (
              <span className="muted number">Zuletzt {formatPerformance(lastPerformance)}</span>
            )}
          </ExerciseRow>
        );
      })}
    </div>
  );
}
