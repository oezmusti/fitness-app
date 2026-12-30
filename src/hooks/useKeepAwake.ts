import { useEffect } from 'react';

/** Hält das Display an, solange die Komponente zu sehen ist. Nicht jedes Gerät erlaubt das. */
export function useKeepAwake() {
  useEffect(() => {
    let wakeLock: WakeLockSentinel | undefined;
    let isFinished = false;

    const release = () => wakeLock?.release().catch(() => {});
    const request = async () => {
      if (document.hidden) return;
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        if (isFinished) release();
      } catch {
        // Zum Beispiel im Stromsparmodus: Dann geht das Display wie gewohnt aus
      }
    };

    request();
    // Beim Verlassen der App endet die Sperre von selbst
    document.addEventListener('visibilitychange', request);
    return () => {
      isFinished = true;
      document.removeEventListener('visibilitychange', request);
      release();
    };
  }, []);
}
