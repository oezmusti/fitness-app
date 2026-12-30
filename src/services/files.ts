/* Dateien aus der App herausgeben */

export const createJsonFile = (name: string, content: string) =>
  new File([content], `${name}.json`, { type: 'application/json' });

function downloadFile(file: File) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** Auf dem iPhone öffnet sich das Teilen-Menü, sonst wird die Datei geladen. Liefert false beim Abbrechen. */
export async function shareOrDownload(file: File): Promise<boolean> {
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return true;
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return false;
  }
  downloadFile(file);
  return true;
}
