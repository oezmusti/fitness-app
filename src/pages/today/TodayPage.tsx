import { IconButton, LinkRow } from '../../components/buttons';
import { PageHeader } from '../../components/layout';
import { Logo } from '../../components/Logo';
import { WeekOverview } from '../../components/WeekOverview';
import { useAppData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { formatDate, LONG_DATE, today } from '../../utils/dates';
import { MonthlyWeightSection } from './MonthlyWeightSection';
import { NextTrainingSection } from './NextTrainingSection';
import { NutritionSection } from './NutritionSection';
import { SuggestionSection } from './SuggestionSection';

export function TodayPage() {
  const { profile, isSample } = useAppData();
  return (
    <main>
      <PageHeader title={<Logo />}>
        <IconButton icon="gear" label="Einstellungen" onClick={() => goTo({ page: 'settings' })} />
      </PageHeader>
      <section className="panel">
        <p className="date-label">{formatDate(today(), LONG_DATE)}</p>
        <WeekOverview />
      </section>
      {!profile && (
        <div className="list spaced">
          <LinkRow
            title="Profil einrichten"
            description="Damit Boost deinen Bedarf berechnen kann"
            onClick={() => goTo({ page: 'profile' })}
          />
        </div>
      )}
      <NutritionSection />
      {isSample && <p className="note">Vorschau mit erfundenen Beispieldaten</p>}
      <NextTrainingSection />
      <MonthlyWeightSection />
      <SuggestionSection />
    </main>
  );
}
