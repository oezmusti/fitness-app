import { LinkRow } from '../../components/buttons';
import { hasEntries } from '../../domain/initialData';
import { saveBackup } from '../../services/backup';
import { useAppData } from '../../stores/appData';

/** Früher lief Boost auch im Browser. Wer dort Einträge hat, kann sie hier in die App mitnehmen. */
export function ExistingEntries() {
  const data = useAppData();
  if (!hasEntries(data)) return null;
  return (
    <div className="list existing-entries">
      <LinkRow
        title="In diesem Browser liegen noch Einträge"
        description="Backup speichern und danach in der installierten App unter Einstellungen laden"
        icon="share"
        onClick={saveBackup}
      />
    </div>
  );
}
