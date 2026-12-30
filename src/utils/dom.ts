/** Ist gerade ein Textfeld aktiv, also die Tastatur offen? */
export function isTyping(): boolean {
  const element = document.activeElement;
  return element instanceof HTMLInputElement && !['date', 'file'].includes(element.type);
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Setzt CSS-Klassen zusammen und lässt leere weg: classNames('row', isActive && 'active') */
export const classNames = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ') || undefined;
