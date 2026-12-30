import { useEffect, useState } from 'react';

/** Die aktuelle Uhrzeit in Millisekunden. Die Komponente zeichnet sich im angegebenen Abstand neu. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, intervalMs);
    // Nach dem Entsperren sofort die richtige Zeit zeigen
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [intervalMs]);

  return now;
}
