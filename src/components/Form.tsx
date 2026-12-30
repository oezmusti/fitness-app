import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import type { Option } from './OptionButtons';

interface FormProps {
  className?: string;
  /** Bekommt alle Eingaben, der Schlüssel ist jeweils der name des Feldes. */
  onSubmit: (values: Record<string, string>) => void;
  children: ReactNode;
}

/** Formular, das beim Absenden die Tastatur schließt */
export function Form({ className = 'form', onSubmit, children }: FormProps) {
  return (
    <form
      className={className}
      onSubmit={event => {
        event.preventDefault();
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        onSubmit(values as Record<string, string>);
      }}
    >
      {children}
    </form>
  );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

/** Beschriftung links, Eingabe rechts */
export const TextField = ({ label, ...props }: TextFieldProps) => (
  <label>
    {label}
    <input autoComplete="off" {...props} />
  </label>
);

interface SelectFieldProps<Value extends string> extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Option<Value>[];
}

export const SelectField = <Value extends string>({ label, options, ...props }: SelectFieldProps<Value>) => (
  <label>
    {label}
    <select {...props}>
      <option value="" disabled>
        Auswählen
      </option>
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);
