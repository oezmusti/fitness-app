import { Button, ExternalLinkRow, LinkRow } from '../../components/buttons';
import { FileRow } from '../../components/FileRow';
import { Form, TextField } from '../../components/Form';
import { Icon } from '../../components/Icon';
import { PageHeader, SectionTitle } from '../../components/layout';
import { APP_VERSION, isPreview, SUPPORT_INSTAGRAM_NAME } from '../../config';
import { calculateNeeds } from '../../domain/body';
import { createEmptyData } from '../../domain/initialData';
import { loadBackup } from '../../services/backup';
import { searchForUpdates } from '../../services/updates';
import { createInitialData, replaceDataWithUndo, updateData, useAppData } from '../../stores/appData';
import { resetTo } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { AppData } from '../../types';
import { parseNumber } from '../../utils/format';
import { NeedsInfo } from '../profile/NeedsInfo';
import { ProfileForm } from '../profile/ProfileForm';
import { BackupRow } from './BackupRow';
import { RestSetting } from './RestSetting';
import { Sources } from './Sources';

const DEFAULT_KCAL = 2000;
const DEFAULT_PROTEIN = 140;

function saveDailyGoal(values: Record<string, string>) {
  const kcal = parseNumber(values.kcal) || DEFAULT_KCAL;
  const protein = parseNumber(values.protein) || DEFAULT_PROTEIN;
  updateData(data => {
    const result = calculateNeeds(data);
    const isAutomatic =
      result.status === 'calculated' && result.needs.kcal === kcal && result.needs.protein === protein;
    data.dailyGoal = { kcal, protein, isAutomatic };
    data.isGoalSet = true;
  });
  showToast('Ziel gespeichert.');
}

function DailyGoalForm() {
  const { kcal, protein } = useAppData().dailyGoal;
  return (
    // Der key füllt die Felder neu, wenn sich das Ziel ändert
    <Form key={`${kcal}-${protein}`} onSubmit={saveDailyGoal}>
      <TextField label="Kalorien" name="kcal" inputMode="numeric" defaultValue={kcal} />
      <TextField label="Protein in g" name="protein" inputMode="numeric" defaultValue={protein} />
      <Button type="submit">Ziel speichern</Button>
    </Form>
  );
}

function replaceAllData(message: string, data: AppData) {
  resetTo({ page: 'today' });
  replaceDataWithUndo(message, data);
}

function DataSection() {
  const { isSample } = useAppData();
  return (
    <>
      <SectionTitle title="Daten" />
      <div className="list">
        <BackupRow noBackupText="Am besten in iCloud Drive" />
        <FileRow title="Backup laden" onSelect={loadBackup} />
        {isPreview && !isSample && (
          <LinkRow
            title="Beispiele laden"
            onClick={() => replaceAllData('Beispieldaten geladen.', createInitialData())}
          />
        )}
        <button
          type="button"
          className="row danger"
          onClick={() => replaceAllData('Alles gelöscht.', createEmptyData())}
        >
          <div>
            <b>Alle Einträge löschen</b>
          </div>
        </button>
      </div>
      <p className="note">Deine Daten liegen nur auf diesem Gerät.</p>
    </>
  );
}

export const SettingsPage = () => (
  <main>
    <PageHeader title="Einstellungen" backTo={{ page: 'today' }} />
    <ProfileForm />
    <SectionTitle title="Tagesziel" />
    <DailyGoalForm />
    <NeedsInfo />
    <SectionTitle title="Training" />
    <RestSetting />
    <DataSection />
    <SectionTitle title="Support und Feedback" />
    <div className="list">
      <ExternalLinkRow
        title="Nachricht auf Instagram schreiben"
        description={`Frage, Fehler oder Idee? Schreib @${SUPPORT_INSTAGRAM_NAME} eine DM.`}
        url={`https://www.instagram.com/${SUPPORT_INSTAGRAM_NAME}/`}
      />
    </div>
    <SectionTitle title="Boost" />
    <div className="list">
      <button type="button" className="row" onClick={searchForUpdates}>
        <div>
          <b>Nach Updates suchen</b>
        </div>
        <span className="muted number">Version {APP_VERSION}</span>
        <Icon name="next" />
      </button>
    </div>
    <Sources />
  </main>
);
