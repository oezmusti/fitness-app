import { useNow } from '../../hooks/useNow';
import { formatDuration } from '../../utils/format';

/** Wie lange das Training schon läuft */
export function WorkoutDuration({ startedAt }: { startedAt: number }) {
  const elapsedSeconds = Math.max(0, Math.floor((useNow() - startedAt) / 1000));
  return (
    <span className="workout-duration number" aria-label="Trainingsdauer" role="timer">
      {formatDuration(elapsedSeconds)}
    </span>
  );
}
