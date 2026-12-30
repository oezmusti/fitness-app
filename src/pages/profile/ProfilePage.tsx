import { PageHeader, SectionTitle } from '../../components/layout';
import { Stat } from '../../components/numbers';
import { calculateBmi, getCurrentKg } from '../../domain/body';
import { useAppData } from '../../stores/appData';
import type { Profile } from '../../types';
import { formatDate } from '../../utils/dates';
import { formatNumber } from '../../utils/format';
import { NeedsInfo } from './NeedsInfo';
import { ProfileForm } from './ProfileForm';
import { WeightForm } from './WeightForm';

function WeightOverview({ profile }: { profile: Profile }) {
  const { startKg, startDate, heightCm } = profile;
  const currentKg = getCurrentKg(useAppData()) ?? startKg;
  const difference = currentKg - startKg;
  const sign = difference > 0 ? '+' : '−';
  const formatBmi = (kg: number) => formatNumber(calculateBmi(kg, heightCm));
  return (
    <>
      <div className="stat-grid panel">
        <Stat value={`${formatNumber(startKg)} kg`} label={`Start am ${formatDate(startDate)}`} />
        <Stat value={`${formatNumber(currentKg)} kg`} label="Aktuell" />
        <Stat
          value={difference === 0 ? '0 kg' : `${sign}${formatNumber(Math.abs(difference))} kg`}
          label="Seit dem Start"
        />
        <Stat
          value={formatBmi(currentKg)}
          label={difference === 0 ? 'BMI' : `BMI, am Start ${formatBmi(startKg)}`}
        />
      </div>
      <p className="note">Der BMI ist nur ein grober Wert, weil er Muskeln und Fett nicht unterscheidet.</p>
      <SectionTitle title="Heutiges Gewicht" />
      <WeightForm />
    </>
  );
}

export function ProfilePage() {
  const { profile } = useAppData();
  return (
    <main>
      <PageHeader title="Profil und Gewicht" backTo={{ page: 'today' }} />
      {profile && <WeightOverview profile={profile} />}
      <ProfileForm />
      <SectionTitle title="Dein Bedarf" />
      <NeedsInfo />
    </main>
  );
}
