import { classNames } from '../utils/dom';
import { Icon } from './Icon';

/** Runder Haken. Mit number steht vor dem Abhaken eine Zahl darin. */
export const CheckMark = ({ isChecked, number }: { isChecked: boolean; number?: number }) => (
  <span className={classNames('check', isChecked && 'active')}>
    {number !== undefined && !isChecked ? number : <Icon name="check" />}
  </span>
);
