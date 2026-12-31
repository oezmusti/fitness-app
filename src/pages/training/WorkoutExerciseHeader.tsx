import type { ReactNode } from 'react';
import { IconButton } from '../../components/buttons';
import { ExerciseThumbnail } from '../../components/ExerciseImage';
import { goTo } from '../../stores/navigation';

interface WorkoutExerciseHeaderProps {
  name: string;
  exerciseIndex: number;
  /** Text unter dem Namen */
  children: ReactNode;
}

/** Bild, Name und Tauschen-Knopf einer Übung im laufenden Training */
export const WorkoutExerciseHeader = ({ name, exerciseIndex, children }: WorkoutExerciseHeaderProps) => (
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
      {children}
    </div>
    <IconButton
      icon="swap"
      label={`${name} tauschen`}
      onClick={() =>
        goTo({ page: 'exercisePicker', purpose: { type: 'swap', exerciseIndex }, selectedNames: [] })
      }
    />
  </div>
);
