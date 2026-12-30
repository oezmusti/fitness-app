import { useLayoutEffect, useRef, useState } from 'react';

/** Misst die Breite eines Elements und meldet Änderungen, zum Beispiel beim Drehen des Handys. */
export function useElementWidth<ElementType extends HTMLElement>() {
  const ref = useRef<ElementType>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
