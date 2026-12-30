import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { classNames } from '../utils/dom';
import { Icon, type IconName } from './Icon';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** Blauer Knopf für die wichtigste Aktion. In einem Formular sendet er es mit type="submit" ab. */
export const Button = ({ className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={classNames('button', className)} {...props} />
);

export const TextButton = ({ className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={classNames('text-button', className)} {...props} />
);

interface IconButtonProps extends ButtonProps {
  icon: IconName;
  /** Wird vorgelesen, weil das Symbol allein keinen Text hat. */
  label: string;
  isQuiet?: boolean;
}

export const IconButton = ({ icon, label, isQuiet, type = 'button', ...props }: IconButtonProps) => (
  <button type={type} className={classNames('icon-button', isQuiet && 'quiet')} aria-label={label} {...props}>
    <Icon name={icon} />
  </button>
);

interface LinkRowProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  onClick: () => void;
}

/** Zeile in einer Liste, die zu einer anderen Seite führt */
export const LinkRow = ({ title, description, icon = 'next', onClick }: LinkRowProps) => (
  <button type="button" className="row" onClick={onClick}>
    <div>
      <b>{title}</b>
      {description && <span className="muted">{description}</span>}
    </div>
    <Icon name={icon} />
  </button>
);

interface ExternalLinkRowProps {
  title: string;
  description?: ReactNode;
  url: string;
}

/** Zeile in einer Liste, die eine andere Website oder App öffnet. Boost bleibt dabei offen. */
export const ExternalLinkRow = ({ title, description, url }: ExternalLinkRowProps) => (
  <a className="row" href={url} target="_blank" rel="noopener noreferrer">
    <div>
      <b>{title}</b>
      {description && <span className="muted">{description}</span>}
    </div>
    <Icon name="next" />
  </a>
);
