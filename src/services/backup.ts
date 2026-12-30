/* Alle Einträge als Datei speichern und wieder laden */
import { isPreview } from '../config';
import { fromStorageFormat, toStorageFormat } from '../storage/storageFormat';
import { getData, replaceDataWithUndo, updateData } from '../stores/appData';
import { resetTo } from '../stores/navigation';
import { showToast } from '../stores/toast';
import { today } from '../utils/dates';

function createBackupFile(): File {
  const content = JSON.stringify(toStorageFormat({ ...getData(), lastBackup: today() }));
  return new File([content], `boost-backup-${today()}.json`, { type: 'application/json' });
}

function downloadFile(file: File) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** Auf dem iPhone öffnet sich das Teilen-Menü, sonst wird die Datei geladen. Liefert false beim Abbrechen. */
async function shareOrDownload(file: File): Promise<boolean> {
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

export async function saveBackup() {
  if (isPreview) return showToast('Das Backup geht erst in der fertigen App.');
  if (!(await shareOrDownload(createBackupFile()))) return;
  updateData(data => {
    data.lastBackup = today();
  });
  showToast('Backup erstellt.');
}

export async function loadBackup(file: File) {
  try {
    const data = fromStorageFormat(JSON.parse(await file.text()));
    if (!data) throw new Error('Kein Boost-Backup');
    resetTo({ page: 'today' });
    replaceDataWithUndo('Backup geladen.', { ...data, isGoalSet: true });
  } catch {
    showToast('Das ist kein gültiges Backup.');
  }
}
