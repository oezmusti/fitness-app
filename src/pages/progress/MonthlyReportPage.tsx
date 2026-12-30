import { MonthSwitcher } from '../../components/DateSwitcher';
import { PageHeader, SectionTitle } from '../../components/layout';
import { BarRow, Change, Stat } from '../../components/numbers';
import { getWeightOfMonth } from '../../domain/body';
import {
  compareStrengths,
  getAverageNutrition,
  getEntriesOfMonth,
  getSetsPerMuscle,
} from '../../domain/monthlyReport';
import { NOTICEABLE_CHANGE } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import { updateView, type ViewOf } from '../../stores/navigation';
import type { IsoMonth, WeightEntry, Workout } from '../../types';
import { addMonths, currentMonth, formatMonth, today, toMonth } from '../../utils/dates';
import { formatNumber } from '../../utils/format';
import { WeightForm } from '../profile/WeightForm';
import { BackupRow } from '../settings/BackupRow';
import { WeightChart } from './WeightChart';

interface StrengthChange {
  name: string;
  change: number;
}

function getHeadline(changes: StrengthChange[]): string {
  if (!changes.length) return 'Deine Ausgangswerte stehen';
  const average = changes.reduce((sum, { change }) => sum + change, 0) / changes.length;
  if (average > NOTICEABLE_CHANGE) return `Im Schnitt ${formatNumber(average)} % stärker als im Vormonat`;
  if (average < -NOTICEABLE_CHANGE) return `Im Schnitt ${formatNumber(-average)} % schwächer als im Vormonat`;
  return 'Kraft gehalten';
}

interface KeyNumbersProps {
  month: IsoMonth;
  weight: WeightEntry;
}

/** Trainings, Gewicht, Kalorien und Protein im Vergleich zum Vormonat */
function KeyNumbers({ month, weight }: KeyNumbersProps) {
  const { workouts, weights, foodLog } = useAppData();
  const previousMonth = addMonths(month, -1);
  const previousWorkoutCount = getEntriesOfMonth(workouts, previousMonth).length;
  const previousWeight = getWeightOfMonth(weights, previousMonth);
  const nutrition = getAverageNutrition(foodLog, month, today());
  const previousNutrition = getAverageNutrition(foodLog, previousMonth, today());
  return (
    <div className="panel">
      <div className="stat-grid">
        <Stat
          value={getEntriesOfMonth(workouts, month).length}
          label="Trainings"
          comparison={previousWorkoutCount > 0 && `Vormonat ${previousWorkoutCount}`}
        />
        <Stat
          value={`${formatNumber(weight.kg)} kg`}
          label="Gewicht"
          comparison={
            previousWeight && <Change value={weight.kg - previousWeight.kg} unit="kg" isRated={false} />
          }
        />
        {nutrition && (
          <>
            <Stat
              value={formatNumber(nutrition.kcal, 0)}
              label="kcal pro Tag"
              comparison={previousNutrition && `Vormonat ${formatNumber(previousNutrition.kcal, 0)}`}
            />
            <Stat
              value={`${formatNumber(nutrition.protein, 0)} g`}
              label="Protein pro Tag"
              comparison={previousNutrition && `Vormonat ${formatNumber(previousNutrition.protein, 0)} g`}
            />
          </>
        )}
      </div>
      {nutrition && <p className="note">Durchschnitt aus {nutrition.dayCount} Tagen mit Einträgen.</p>}
    </div>
  );
}

function StrengthSection({ changes }: { changes: StrengthChange[] }) {
  if (!changes.length) return null;
  const largestChange = Math.max(1, ...changes.map(({ change }) => Math.abs(change)));
  return (
    <>
      <SectionTitle title="Kraft gegen Vormonat" />
      <div className="panel">
        {changes.map(({ name, change }) => (
          <BarRow key={name} label={name} percent={(Math.max(0, change) / largestChange) * 100}>
            <Change value={change} unit="%" />
          </BarRow>
        ))}
      </div>
    </>
  );
}

function MuscleSection({ workouts }: { workouts: Workout[] }) {
  const setsPerMuscle = getSetsPerMuscle(workouts);
  const mostSets = setsPerMuscle[0]?.sets;
  if (!mostSets) return null;
  return (
    <>
      <SectionTitle title="Sätze pro Muskel" />
      <div className="panel">
        {setsPerMuscle.map(({ muscle, sets }) => (
          <BarRow key={muscle} label={muscle} percent={(sets / mostSets) * 100}>
            <span className="number">{formatNumber(sets)}</span>
          </BarRow>
        ))}
        <p className="note">Hilfsmuskeln zählen halb, zum Beispiel Trizeps beim Bankdrücken.</p>
      </div>
    </>
  );
}

function Report({ month, weight }: KeyNumbersProps) {
  const data = useAppData();
  const workouts = getEntriesOfMonth(data.workouts, month);
  const previousWorkouts = getEntriesOfMonth(data.workouts, addMonths(month, -1));
  const strengthChanges = compareStrengths(workouts, previousWorkouts);
  return (
    <>
      <p className="headline">{getHeadline(strengthChanges)}</p>
      <KeyNumbers month={month} weight={weight} />
      <StrengthSection changes={strengthChanges} />
      <MuscleSection workouts={workouts} />
      <SectionTitle title="Gewicht" />
      <WeightChart weights={data.weights.filter(entry => toMonth(entry.date) <= month)} />
      <div className="list spaced">
        <BackupRow noBackupText="Du hast noch kein Backup" />
      </div>
    </>
  );
}

/** Monatsanalyse. Ohne Gewicht für den Monat fragt sie zuerst danach. */
export function MonthlyReportPage({ view }: { view: ViewOf<'monthlyReport'> }) {
  const { weights } = useAppData();
  const { month = currentMonth() } = view;
  const weight = getWeightOfMonth(weights, month);
  return (
    <main>
      <PageHeader title="Monatsanalyse" backTo={{ page: 'progress' }} />
      <MonthSwitcher
        month={month}
        onChange={newMonth => updateView({ page: 'monthlyReport', month: newMonth })}
      />
      {weight ? (
        <Report month={month} weight={weight} />
      ) : (
        <>
          <SectionTitle title="Erst wiegen, dann Analyse" />
          <p className="muted">Für {formatMonth(month)} ist noch kein Gewicht eingetragen.</p>
          <WeightForm month={month} />
        </>
      )}
    </main>
  );
}
