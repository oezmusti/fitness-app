import { useId, useState } from 'react';
import { classNames } from '../utils/dom';
import type { Option } from './OptionButtons';

interface MultiSelectFieldProps<Value extends string> {
  label: string;
  /** Steht rechts, solange nichts gewählt ist. */
  placeholder: string;
  options: Option<Value>[];
  values: Value[];
  onChange: (values: Value[]) => void;
  disabled?: boolean;
}

/** Wie SelectField, aber für mehrere Werte. Antippen klappt die Auswahl auf, sie lässt sich zur Seite wischen. */
export function MultiSelectField<Value extends string>({
  label,
  placeholder,
  options,
  values,
  onChange,
  disabled = false,
}: MultiSelectFieldProps<Value>) {
  const [isOpen, setIsOpen] = useState(false);
  const optionsId = useId();
  const isExpanded = isOpen && !disabled;
  const selectedLabels = options.filter(option => values.includes(option.value)).map(option => option.label);

  const toggle = (value: Value) =>
    onChange(values.includes(value) ? values.filter(entry => entry !== value) : [...values, value]);

  return (
    <div className="multi-select">
      <button
        type="button"
        className={classNames('multi-select-toggle', isExpanded && 'open')}
        aria-expanded={isExpanded}
        aria-controls={optionsId}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
      >
        {label}
        <span className={classNames(!selectedLabels.length && 'placeholder')}>
          {selectedLabels.join(', ') || placeholder}
        </span>
      </button>
      <div
        id={optionsId}
        className="multi-select-options"
        role="group"
        aria-label={label}
        hidden={!isExpanded}
      >
        {options.map(option => {
          const isSelected = values.includes(option.value);
          return (
            <button
              type="button"
              key={option.value}
              className={classNames(isSelected && 'active')}
              aria-pressed={isSelected}
              onClick={() => toggle(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
