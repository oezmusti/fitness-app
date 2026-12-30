import type { ReactNode } from 'react';
import { Icon } from '../../components/Icon';

const STEPS: { title: ReactNode; text?: ReactNode }[] = [
  { title: 'Öffne diese Seite in Safari' },
  {
    title: (
      <>
        Tipp auf „Teilen“ <Icon name="share" />
      </>
    ),
    text: 'Siehst du das Symbol nicht, tipp zuerst auf die drei Punkte neben der Adresse.',
  },
  {
    title: 'Wähle „Zum Home-Bildschirm“',
    text: 'Scroll in der Liste nach unten, bis der Eintrag kommt.',
  },
  {
    title: 'Lass „Als Web-App öffnen“ eingeschaltet',
    text: 'Den Schalter gibt es ab iOS 26. Ohne ihn landest du immer wieder auf dieser Seite.',
  },
  {
    title: 'Tipp auf „Hinzufügen“',
    text: 'Boost liegt jetzt auf deinem Home-Bildschirm. Öffne es einmal mit Internet.',
  },
];

export const InstallSteps = () => (
  <ol className="list install-steps">
    {STEPS.map(({ title, text }, index) => (
      <li className="row" key={index}>
        <span className="step-number">{index + 1}</span>
        <div>
          <b>{title}</b>
          {text && <span className="muted">{text}</span>}
        </div>
      </li>
    ))}
  </ol>
);
