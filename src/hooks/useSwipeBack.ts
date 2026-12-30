import { useEffect } from 'react';

const EDGE_WIDTH = 26;
const MIN_DISTANCE = 70;
const MAX_DRIFT = 60;

/** Wischen vom linken Rand geht zurück, wie in nativen Apps. */
export function useSwipeBack(onSwipeBack: () => void) {
  useEffect(() => {
    let start: { x: number; y: number } | null = null;

    const handleTouchStart = ({ touches }: TouchEvent) => {
      const touch = touches[0];
      start = touch && touch.clientX < EDGE_WIDTH ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const handleTouchEnd = ({ changedTouches }: TouchEvent) => {
      const touch = changedTouches[0];
      if (!start || !touch) return;
      const distance = touch.clientX - start.x;
      const drift = Math.abs(touch.clientY - start.y);
      start = null;
      if (distance > MIN_DISTANCE && drift < MAX_DRIFT) onSwipeBack();
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onSwipeBack]);
}
