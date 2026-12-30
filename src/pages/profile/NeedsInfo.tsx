import { TextButton } from '../../components/buttons';
import { Stat } from '../../components/numbers';
import { calculateNeeds, getUpdatedGoal } from '../../domain/body';
import { updateData, useAppData } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import { formatNumber } from '../../utils/format';

function applyCalculatedGoal() {
  updateData(data => {
    data.dailyGoal.isAutomatic = true;
    data.isGoalSet = true;
    data.dailyGoal = getUpdatedGoal(data);
  });
  showToast('Ziel übernommen.');
}

const formatRoundedKcal = (kcal: number) => formatNumber(Math.round(kcal / 10) * 10, 0);

/** Berechneter Bedarf, mit Angebot, ihn als Tagesziel zu übernehmen */
export function NeedsInfo() {
  const data = useAppData();
  const result = calculateNeeds(data);
  if (result.status === 'incomplete') {
    return <p className="note">Füll dein Profil ganz aus, dann berechnet Boost dein Tagesziel.</p>;
  }
  if (result.status === 'minor') {
    return <p className="note">Die Formel gilt nur für Erwachsene. Trag dein Ziel deshalb selbst ein.</p>;
  }

  const { needs } = result;
  const { dailyGoal } = data;
  const isApplied = dailyGoal.kcal === needs.kcal && dailyGoal.protein === needs.protein;
  return (
    <>
      <div className="stats stats-three">
        <Stat value={formatRoundedKcal(needs.basalRate)} label="Grundumsatz" />
        <Stat value={formatRoundedKcal(needs.dailyNeed)} label="Tagesbedarf" />
        <Stat value={formatRoundedKcal(needs.kcal)} label={needs.targetLabel} />
      </div>
      {!isApplied && (
        <TextButton className="centered-link" onClick={applyCalculatedGoal}>
          Berechnetes Ziel übernehmen: {formatNumber(needs.kcal, 0)} kcal, {needs.protein} g
        </TextButton>
      )}
      <p className="note">
        Geschätzt für {formatNumber(needs.kg)} kg, Protein mit {formatNumber(needs.proteinPerKg)} g pro kg.{' '}
        {needs.isUnderweight &&
          'Dein Gewicht ist für deine Größe schon niedrig, deshalb rechnet Boost ohne Abzug. '}
        {dailyGoal.isAutomatic && 'Passt sich an, wenn du dich wiegst. '}
        Beobachte dein Gewicht ein paar Wochen und passe die Werte an. Das ersetzt keine ärztliche Beratung.
      </p>
    </>
  );
}
