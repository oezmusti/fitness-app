export const APP_VERSION = __APP_VERSION__;

/**
 * Unter diesen Namen liegen die Einträge auf dem Gerät.
 * Nicht ändern: Sonst findet die App die gespeicherten Trainings und Mahlzeiten nicht mehr.
 */
export const DATABASE_NAME = 'fitness';
export const STORE_NAME = 'kv';
export const STORAGE_KEY = 'fitapp-v1';

/** Nur in der Vorschau gesetzt: erfundene Beispieldaten im Speicherformat und eingebettete Bilder */
interface PreviewSettings {
  sampleData: unknown;
  images: Record<string, string>;
}

declare global {
  interface Window {
    boostPreview?: PreviewSettings;
  }
}

export const preview = globalThis.window?.boostPreview;
export const isPreview = Boolean(preview);
