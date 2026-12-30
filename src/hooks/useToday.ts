import { useEffect, useState } from 'react';
import { today } from '../utils/dates';

/** Der heutige Tag. Bleibt die App über Nacht offen, ändert er sich beim nächsten Öffnen. */
export function useToday() {
  const [date, setDate] = useState(today);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) setDate(today());
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return date;
}
