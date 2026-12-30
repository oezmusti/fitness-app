import { TextButton } from '../../components/buttons';
import { MonthSwitcher } from '../../components/DateSwitcher';
import { ExerciseRow } from '../../components/exerciseRows';
import { Icon } from '../../components/Icon';
import { PageHeader, SectionTitle } from '../../components/layout';
import { getEntriesOfMonth } from '../../domain/monthlyReport';
import { countSets, formatSets } from '../../domain/training';
import { useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import type { IsoDate, IsoMonth, Workout } from '../../types';
import {
  addDays,
  firstDayOfMonth,
  formatDate,
  getWeekdayIndex,
  lastDayOfMonth,
  LONG_DATE,
  today,
  toMonth,
  WEEKDAYS,
} from '../../utils/dates';
import { classNames } from '../../utils/dom';
import { pluralize } from '../../utils/format';
import { TrainingTabs } from './TrainingTabs';

const MAX_LABEL_LENGTH = 7;

/** „Brust & Rücken“ wird im Kalender zu „Brust“. */
const shortenUnitName = (name = '') => name.split(/[\s,&]+/)[0]?.slice(0, MAX_LABEL_LENGTH);

const WorkoutRow = ({ workout }: { workout: Workout }) => (
  <button
    type="button"
    className="row"
    onClick={() => goTo({ page: 'workoutSummary', workoutId: workout.id })}
  >
    <div>
      <b>{workout.unit}</b>
      <span className="muted number">
        {pluralize(workout.exercises.length, 'Übung', 'Übungen')} · {countSets(workout.exercises)} Sätze
      </span>
    </div>
    <span className="muted">
      {formatDate(workout.date, { weekday: 'short', day: 'numeric', month: 'short' })}
    </span>
    <Icon name="next" />
  </button>
);

interface CalendarDayProps {
  date: IsoDate;
  unitNames: string[];
  isSelected: boolean;
  onSelect: () => void;
}

function CalendarDay({ date, unitNames, isSelected, onSelect }: CalendarDayProps) {
  const hasTrained = unitNames.length > 0;
  const label = formatDate(date, { day: 'numeric', month: 'long' });
  return (
    <button
      type="button"
      className={classNames(hasTrained && 'active', date === today() && 'today', isSelected && 'selected')}
      aria-pressed={isSelected}
      aria-label={[label, ...unitNames].join(', ')}
      onClick={onSelect}
    >
      <i>{Number(date.slice(8))}</i>
      <span>{shortenUnitName(unitNames[0])}</span>
    </button>
  );
}

interface CalendarGridProps {
  month: IsoMonth;
  workouts: Workout[];
  selectedDate: IsoDate | undefined;
  onSelect: (date: IsoDate) => void;
}

function CalendarGrid({ month, workouts, selectedDate, onSelect }: CalendarGridProps) {
  const firstDay = firstDayOfMonth(month);
  const dayCount = Number(lastDayOfMonth(month).slice(8));
  const dates = Array.from({ length: dayCount }, (_, index) => addDays(firstDay, index));
  return (
    <div className="calendar">
      {WEEKDAYS.map(weekday => (
        <span className="muted" aria-hidden="true" key={weekday}>
          {weekday}
        </span>
      ))}
      {Array.from({ length: getWeekdayIndex(firstDay) }, (_, index) => (
        <span key={index} />
      ))}
      {dates.map(date => (
        <CalendarDay
          key={date}
          date={date}
          unitNames={workouts.filter(workout => workout.date === date).map(workout => workout.unit)}
          isSelected={date === selectedDate}
          onSelect={() => onSelect(date)}
        />
      ))}
    </div>
  );
}

interface DaySectionProps {
  date: IsoDate;
  workouts: Workout[];
  onClose: () => void;
}

const DaySection = ({ date, workouts, onClose }: DaySectionProps) => (
  <>
    <SectionTitle title={formatDate(date, LONG_DATE)}>
      <TextButton onClick={onClose}>Ganzer Monat</TextButton>
    </SectionTitle>
    {workouts.map(workout => (
      <div className="list" key={workout.id}>
        <WorkoutRow workout={workout} />
        {workout.exercises.map(({ name, sets, warmUpSets }, index) => (
          <ExerciseRow key={index} name={name}>
            <span className="muted number">{formatSets(sets)}</span>
            {warmUpSets && <span className="muted number">Aufwärmen {formatSets(warmUpSets)}</span>}
          </ExerciseRow>
        ))}
      </div>
    ))}
    {workouts.length === 0 && <p className="muted">An diesem Tag ist kein Training gespeichert.</p>}
  </>
);

const MonthSection = ({ workouts }: { workouts: Workout[] }) => (
  <>
    <SectionTitle title={pluralize(workouts.length, 'Training', 'Trainings')} />
    <div className="list">
      {[...workouts].reverse().map(workout => (
        <WorkoutRow key={workout.id} workout={workout} />
      ))}
      {workouts.length === 0 && (
        <p className="row muted">In diesem Monat ist noch kein Training gespeichert.</p>
      )}
    </div>
  </>
);

export function CalendarPage({ view }: { view: ViewOf<'calendar'> }) {
  const { selectedDate, month = toMonth(selectedDate ?? today()) } = view;
  const workouts = getEntriesOfMonth(useAppData().workouts, month);

  const select = (date: IsoDate | undefined) => updateView({ page: 'calendar', month, selectedDate: date });
  return (
    <main>
      <PageHeader title="Training" />
      <TrainingTabs value="calendar" />
      <MonthSwitcher
        month={month}
        onChange={newMonth => updateView({ page: 'calendar', month: newMonth, selectedDate: undefined })}
      />
      <CalendarGrid
        month={month}
        workouts={workouts}
        selectedDate={selectedDate}
        // Noch einmal auf denselben Tag tippen zeigt wieder den ganzen Monat
        onSelect={date => select(date === selectedDate ? undefined : date)}
      />
      {selectedDate ? (
        <DaySection
          date={selectedDate}
          workouts={workouts.filter(workout => workout.date === selectedDate)}
          onClose={() => select(undefined)}
        />
      ) : (
        <MonthSection workouts={workouts} />
      )}
    </main>
  );
}
