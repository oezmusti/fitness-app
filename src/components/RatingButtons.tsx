import { type Icon, SmileyIcon, SmileyMehIcon, SmileySadIcon } from '@phosphor-icons/react';
import type { Rating } from '../types';
import { classNames } from '../utils/dom';

const RATINGS: Record<Rating, { label: string; icon: Icon }> = {
  bad: { label: 'Schlecht', icon: SmileySadIcon },
  ok: { label: 'Ok', icon: SmileyMehIcon },
  good: { label: 'Gut', icon: SmileyIcon },
};

/** Zeigt eine Bewertung als Gesicht. */
export function RatingIcon({ rating }: { rating: Rating }) {
  const { label, icon: FaceIcon } = RATINGS[rating];
  return (
    <FaceIcon className={`rating-icon ${rating}`} size={24} role="img" aria-label={`Bewertung: ${label}`} />
  );
}

interface RatingButtonsProps {
  /** Was bewertet wird, wird vorgelesen */
  subject: string;
  value: Rating | undefined;
  onChange: (rating: Rating | undefined) => void;
  /** Nur die Gesichter ohne Text, für Listen */
  isCompact?: boolean;
}

/** Auswahl aus schlecht, ok und gut. Noch einmal tippen nimmt die Bewertung zurück. */
export const RatingButtons = ({ subject, value, onChange, isCompact }: RatingButtonsProps) => (
  <div className={classNames('rating-buttons', isCompact && 'compact')}>
    {(Object.keys(RATINGS) as Rating[]).map(rating => {
      const { label, icon: FaceIcon } = RATINGS[rating];
      const isActive = rating === value;
      return (
        <button
          type="button"
          key={rating}
          className={classNames(isActive && `active ${rating}`)}
          aria-pressed={isActive}
          aria-label={`${subject}: ${label}`}
          onClick={() => onChange(isActive ? undefined : rating)}
        >
          <FaceIcon size={isCompact ? 26 : 34} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
          {!isCompact && label}
        </button>
      );
    })}
  </div>
);
