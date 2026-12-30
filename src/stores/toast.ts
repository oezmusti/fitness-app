/* Kurze Meldung am unteren Rand */
import { create } from 'zustand';

const VISIBLE_DURATION = 5000;

interface Toast {
  /** Neue Nummer bei jeder Meldung, damit die Animation neu startet */
  id: number;
  message: string;
  onUndo?: () => void;
}

export const useToast = create<{ toast: Toast | null }>(() => ({ toast: null }));

let hideTimer: ReturnType<typeof setTimeout> | undefined;

export const hideToast = () => useToast.setState({ toast: null });

/** Mit onUndo erscheint neben der Meldung „Rückgängig“. */
export function showToast(message: string, onUndo?: () => void) {
  useToast.setState(({ toast }) => ({ toast: { id: (toast?.id ?? 0) + 1, message, onUndo } }));
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideToast, VISIBLE_DURATION);
}
