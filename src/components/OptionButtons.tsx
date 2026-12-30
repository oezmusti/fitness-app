import { classNames } from '../utils/dom';

export interface Option<Value extends string> {
  value: Value;
  label: string;
}

interface OptionButtonsProps<Value extends string> {
  options: Option<Value>[];
  /** Ohne Wert ist nichts markiert. */
  value: Value | undefined;
  onChange: (value: Value) => void;
}

function OptionButtons<Value extends string>({ options, value, onChange }: OptionButtonsProps<Value>) {
  return options.map(option => {
    const isActive = option.value === value;
    return (
      <button
        type="button"
        key={option.value}
        className={classNames(isActive && 'active')}
        aria-pressed={isActive}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    );
  });
}

/** Umschalter zwischen Ansichten */
export const SegmentedControl = <Value extends string>(props: OptionButtonsProps<Value>) => (
  <div className="segmented-control">
    <OptionButtons {...props} />
  </div>
);

const MANY_CHIPS = 6;

/** Auswahl oder Filter in einer Zeile, die sich zur Seite wischen lässt */
export const Chips = <Value extends string>(props: OptionButtonsProps<Value>) => (
  <div className={classNames('chips', props.options.length > MANY_CHIPS && 'chips-spread')}>
    <OptionButtons {...props} />
  </div>
);
