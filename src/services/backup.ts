/* Alle Einträge als Datei speichern und wieder laden */
import { isPreview } from '../config';
import { fromStorageFormat, toStorageFormat } from '../storage/storageFormat';
import { getData, replaceDataWithUndo, updateData } from '../stores/appData';
import { resetTo } from '../stores/navigation';
import { showToast } from '../stores/toast';
import { today } from '../utils/dates';
import { createJsonFile, shareOrDownload } from './files';

function createBackupFile(): File {
  const content = JSON.stringify(toStorageFormat({ ...getData(), lastBackup: today() }));
  return createJsonFile(`boost-backup-${today()}`, content);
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
