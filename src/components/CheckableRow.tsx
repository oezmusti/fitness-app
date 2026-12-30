import type { ReactNode } from 'react';
import { CheckMark } from './CheckMark';

interface CheckableRowProps {
  isChecked: boolean;
  onToggle: () => void;
  number?: number;
  children: ReactNode;
  right?: ReactNode;
}

/** Zeile zum Abhaken, zum Beispiel eine Zutat oder ein Supplement */
export const CheckableRow = ({ isChecked, onToggle, number, children, right }: CheckableRowProps) => (
  <button type="button" className="row" aria-pressed={isChecked} onClick={onToggle}>
    <CheckMark isChecked={isChecked} number={number} />
    <div>{children}</div>
    {right}
  </button>
);
