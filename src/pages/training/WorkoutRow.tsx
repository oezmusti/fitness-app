import { Icon } from '../../components/Icon';
import { formatVolume } from '../../domain/training';
import { goTo } from '../../stores/navigation';
import type { Workout } from '../../types';
import { formatDate } from '../../utils/dates';

/** Gespeichertes Training in einer Liste, öffnet die Zusammenfassung */
export const WorkoutRow = ({ workout }: { workout: Workout }) => (
  <button
    type="button"
    className="row"
    onClick={() => goTo({ page: 'workoutSummary', workoutId: workout.id })}
  >
    <div>
      <b>{workout.unit}</b>
      <span className="muted number">{formatVolume(workout.exercises)}</span>
    </div>
    <span className="muted">
      {formatDate(workout.date, { weekday: 'short', day: 'numeric', month: 'short' })}
    </span>
    <Icon name="next" />
  </button>
);
