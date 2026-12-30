import { useEffect } from 'react';
import { isTyping } from '../utils/dom';

/** Kurz warten: Beim Wechsel zwischen zwei Feldern ist für einen Moment keines aktiv. */
const FIELD_CHANGE_DELAY = 60;

/**
 * Verhalten der Bildschirmtastatur wie in einer nativen App:
 * Solange sie offen ist, verschwindet die Navigation. Enter schließt sie bei Feldern ohne Formular.
 */
export function useKeyboardBehavior() {
  useEffect(() => {
    const updateClass = () => document.body.classList.toggle('keyboard-open', isTyping());

    const handleFocusIn = ({ target }: FocusEvent) => {
      if (isTyping() && target instanceof HTMLInputElement) target.enterKeyHint = target.form ? 'go' : 'done';
      updateClass();
    };
    const handleFocusOut = () => setTimeout(updateClass, FIELD_CHANGE_DELAY);
    const handleKeyDown = ({ key, isComposing, target }: KeyboardEvent) => {
      const isEnter = key === 'Enter' && !isComposing;
      if (isEnter && isTyping() && target instanceof HTMLInputElement && !target.form) target.blur();
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}
