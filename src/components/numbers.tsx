/* Zahlen anzeigen: nebeneinander, als Balken oder als Veränderung */
import type { ReactNode } from 'react';
import { NOTICEABLE_CHANGE } from '../domain/training';
import type { Nutrition } from '../types';
import { classNames } from '../utils/dom';
import { formatNumber } from '../utils/format';

interface StatProps {
  value: ReactNode;
  label: ReactNode;
  /** Zweite Zeile, zum Beispiel der Wert vom Vormonat */
  comparison?: ReactNode;
}

export const Stat = ({ value, label, comparison }: StatProps) => (
  <div>
    <b className="number">{value}</b>
    <span className="muted">
      {label}
      {comparison && <br />}
      {comparison}
    </span>
  </div>
);

export const NutritionStats = ({ kcal, protein, carbs, fat }: Nutrition) => (
  <div className="stats">
    <Stat value={formatNumber(kcal, 0)} label="kcal" />
    <Stat value={`${formatNumber(protein)} g`} label="Protein" />
    <Stat value={`${formatNumber(carbs)} g`} label="Kohlenh." />
    <Stat value={`${formatNumber(fat)} g`} label="Fett" />
  </div>
);

export const ProgressBar = ({ percent }: { percent: number }) => (
  <div className="progress-bar">
    <i style={{ width: `${percent}%` }} />
  </div>
);

interface BarRowProps {
  label: string;
  percent: number;
  children: ReactNode;
}

/** Zeile in einem Balkendiagramm, rechts steht der Wert. */
export const BarRow = ({ label, percent, children }: BarRowProps) => (
  <div className="bar-row">
    <span>{label}</span>
    <i style={{ width: `${percent}%` }} />
    {children}
  </div>
);

interface ChangeProps {
  /** null heißt: Es gibt noch keinen Vergleich. */
  value: number | null;
  unit: string;
  /** Färbt mehr grün und weniger rot. Beim Gewicht ist das aus. */
  isRated?: boolean;
}

export function Change({ value, unit, isRated = true }: ChangeProps) {
  if (value === null) return <span className="muted">neu</span>;
  if (Math.abs(value) < NOTICEABLE_CHANGE) return <span className="muted">gleich</span>;
  const rating = value > 0 ? 'positive' : 'negative';
  return (
    <span className={classNames('number', isRated && rating)}>
      {value > 0 ? '+' : '−'}
      {formatNumber(Math.abs(value))} {unit}
    </span>
  );
}
