import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/dom';
import { formatNumber } from '../utils/format';

const DURATION = 700;

/** Zahl, die beim ersten Anzeigen von 0 hochzählt */
export function CountUp({ value }: { value: number }) {
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const startTime = performance.now();
    let frame = requestAnimationFrame(function showFrame(time) {
      const newProgress = Math.min(1, Math.max(0, time - startTime) / DURATION);
      setProgress(newProgress);
      if (newProgress < 1) frame = requestAnimationFrame(showFrame);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const easedProgress = 1 - (1 - progress) ** 3;
  return formatNumber(value * easedProgress, 0);
}
