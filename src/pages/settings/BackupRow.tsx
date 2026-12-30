import { LinkRow } from '../../components/buttons';
import { saveBackup } from '../../services/backup';
import { useAppData } from '../../stores/appData';
import { formatDate } from '../../utils/dates';

export function BackupRow({ noBackupText }: { noBackupText: string }) {
  const { lastBackup } = useAppData();
  return (
    <LinkRow
      title="Backup speichern"
      description={lastBackup ? `Letztes am ${formatDate(lastBackup)}` : noBackupText}
      onClick={saveBackup}
    />
  );
}
