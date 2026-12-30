import type { IsoMonth } from '../types';
import { addMonths, currentMonth, formatMonth } from '../utils/dates';
import { IconButton } from './buttons';

interface DateSwitcherProps {
  label: string;
  previousLabel: string;
  nextLabel: string;
  isLast: boolean;
  /** -1 für zurück, 1 für vor */
  onChange: (step: -1 | 1) => void;
}

/** Vor und zurück blättern */
export const DateSwitcher = ({ label, previousLabel, nextLabel, isLast, onChange }: DateSwitcherProps) => (
  <div className="date-switcher">
    <IconButton icon="back" label={previousLabel} onClick={() => onChange(-1)} />
    <b>{label}</b>
    <IconButton icon="next" label={nextLabel} disabled={isLast} onClick={() => onChange(1)} />
  </div>
);

interface MonthSwitcherProps {
  month: IsoMonth;
  onChange: (month: IsoMonth) => void;
}

export const MonthSwitcher = ({ month, onChange }: MonthSwitcherProps) => (
  <DateSwitcher
    label={formatMonth(month)}
    previousLabel="Vormonat"
    nextLabel="Nächster Monat"
    isLast={month >= currentMonth()}
    onChange={step => onChange(addMonths(month, step))}
  />
);
