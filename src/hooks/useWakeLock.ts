import { useEffect, useState } from 'react';
import { showToast } from '../stores/toast';

/** Hält auf Wunsch das Display an, zum Beispiel beim Kochen. Beim Verlassen der Seite endet das. */
export function useWakeLock() {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (!wakeLock) return;
    const handleRelease = () => setWakeLock(null);
    wakeLock.addEventListener('release', handleRelease);
    return () => {
      wakeLock.removeEventListener('release', handleRelease);
      wakeLock.release().catch(() => {});
    };
  }, [wakeLock]);

  const toggle = async () => {
    try {
      setWakeLock(wakeLock ? null : await navigator.wakeLock.request('screen'));
    } catch {
      showToast('Das erlaubt dein Gerät gerade nicht.');
    }
  };

  return { isSupported: 'wakeLock' in navigator, isActive: Boolean(wakeLock), toggle };
}
