import { useAppData } from '../stores/appData';
import { goTo } from '../stores/navigation';
import { addDays, formatDate, getWeekdayIndex, LONG_DATE, today, WEEKDAYS } from '../utils/dates';
import { classNames } from '../utils/dom';

/** Die aktuelle Woche, Trainingstage sind markiert. */
export function WeekOverview() {
  const { workouts } = useAppData();
  const monday = addDays(today(), -getWeekdayIndex(today()));
  return (
    <div className="week">
      {WEEKDAYS.map((weekday, index) => {
        const date = addDays(monday, index);
        const unitNames = workouts.filter(workout => workout.date === date).map(workout => workout.unit);
        const hasTrained = unitNames.length > 0;
        return (
          <button
            type="button"
            key={date}
            className={classNames(hasTrained && 'active', date === today() && 'today')}
            aria-label={
              formatDate(date, LONG_DATE) + (hasTrained ? `, trainiert: ${unitNames.join(', ')}` : '')
            }
            onClick={() => goTo({ page: 'calendar', selectedDate: date })}
          >
            <span>{weekday}</span>
            <i>{Number(date.slice(8))}</i>
          </button>
        );
      })}
    </div>
  );
}
