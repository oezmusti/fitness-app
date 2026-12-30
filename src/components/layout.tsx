import type { ReactNode } from 'react';
import { goBack, type View } from '../stores/navigation';
import { IconButton } from './buttons';

interface PageHeaderProps {
  title: ReactNode;
  /** Mit backTo erscheint der Zurück-Knopf. Die Seite gilt nur, wenn es keinen Verlauf gibt. */
  backTo?: View;
  children?: ReactNode;
}

export const PageHeader = ({ title, backTo, children }: PageHeaderProps) => (
  <header className={backTo ? 'header' : 'header header-large'}>
    {/* Die id braucht auch die Wischgeste in App.tsx */}
    {backTo && <IconButton id="back-button" icon="back" label="Zurück" onClick={() => goBack(backTo)} />}
    <h1>{title}</h1>
    <div>{children}</div>
  </header>
);

/** Überschrift eines Abschnitts, rechts daneben ist Platz für Knöpfe. */
export const SectionTitle = ({ title, children }: { title: ReactNode; children?: ReactNode }) => (
  <div className="section-title">
    <h2>{title}</h2>
    {children}
  </div>
);
