import { LinkRow } from '../../components/buttons';
import { PageHeader, SectionTitle } from '../../components/layout';
import { LineChart } from '../../components/LineChart';
import { Change } from '../../components/numbers';
import { isCardio } from '../../domain/cardio';
import { getExerciseHistory, getHistoryUnit } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import { formatDate } from '../../utils/dates';
import { WeightForm } from '../profile/WeightForm';
import { WeightChart } from './WeightChart';

const DEFAULT_EXERCISE = 'Bankdrücken';

/** Verlauf einer Übung zum Auswählen: Kraftwert oder Kardio-Minuten */
function ExerciseChart({ exerciseName }: { exerciseName: string | undefined }) {
  const { workouts } = useAppData();
  const trainedNames = workouts.flatMap(workout => workout.exercises.map(exercise => exercise.name));
  const options = [...new Set(trainedNames)].sort();
  const selectedName =
    [exerciseName, DEFAULT_EXERCISE].find(name => name && options.includes(name)) ?? options[0];
  if (!selectedName) {
    return <p className="muted">Nach deinem ersten Training siehst du hier deinen Verlauf.</p>;
  }

  const history = getExerciseHistory(workouts, selectedName);
  const first = history[0];
  const last = history.at(-1);
  return (
    <>
      <select
        aria-label="Übung"
        value={selectedName}
        onChange={event => updateView({ page: 'progress', exerciseName: event.target.value })}
      >
        {options.map(name => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <LineChart key={selectedName} points={history} unit={getHistoryUnit(selectedName)} />
      {first && last && history.length > 1 && !isCardio(selectedName) && (
        <p className="note">
          Seit {formatDate(first.date)}: <Change value={(last.value / first.value - 1) * 100} unit="%" />
        </p>
      )}
    </>
  );
}

export function ProgressPage({ view }: { view: ViewOf<'progress'> }) {
  const { weights } = useAppData();
  return (
    <main>
      <PageHeader title="Fortschritt" />
      <div className="list">
        <LinkRow title="Monatsanalyse" onClick={() => goTo({ page: 'monthlyReport' })} />
        <LinkRow title="Profil und Gewicht" onClick={() => goTo({ page: 'profile' })} />
      </div>
      <SectionTitle title="Kraft und Kardio" />
      <div className="panel">
        <ExerciseChart exerciseName={view.exerciseName} />
      </div>
      <SectionTitle title="Gewicht" />
      <WeightChart weights={weights} />
      <div className="spaced" />
      <WeightForm />
    </main>
  );
}
