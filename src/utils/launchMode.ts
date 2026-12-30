import { isPreview } from '../config';

/** Wurde Boost vom Home-Bildschirm oder als installierte App gestartet? */
const isInstalledApp = () =>
  // Eigene Angabe von Safari auf dem iPhone, alle anderen Browser kennen display-mode
  ('standalone' in navigator && navigator.standalone === true) ||
  matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches;

/**
 * Im normalen Browser erscheint statt der App die Landingpage mit der Anleitung zum Installieren.
 * Beim Entwickeln erscheint immer die App. Die Landingpage zeigt dort http://localhost:5173/?landing
 */
export function shouldShowLandingPage(): boolean {
  if (import.meta.env.DEV) return new URLSearchParams(location.search).has('landing');
  return !isPreview && !isInstalledApp();
}
