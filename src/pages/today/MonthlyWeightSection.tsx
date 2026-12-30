import { SectionTitle } from '../../components/layout';
import { getWeightOfMonth } from '../../domain/body';
import { useAppData } from '../../stores/appData';
import { currentMonth, formatDate, today } from '../../utils/dates';
import { WeightForm } from '../profile/WeightForm';

/** Erinnert einmal im Monat ans Wiegen. */
export function MonthlyWeightSection() {
  const { profile, weights } = useAppData();
  if (!profile || getWeightOfMonth(weights, currentMonth())) return null;
  return (
    <>
      <SectionTitle title="Monatsgewicht" />
      <WeightForm />
      <p className="note">Danach öffnet sich die Analyse für {formatDate(today(), { month: 'long' })}.</p>
    </>
  );
}
