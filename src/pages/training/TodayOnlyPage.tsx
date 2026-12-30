import { LinkRow } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { PageHeader } from '../../components/layout';
import { Chips } from '../../components/OptionButtons';
import { unitTemplates } from '../../data/exercises';
import { createUnit } from '../../domain/exercises';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import { startWorkout } from './startWorkout';

/** Einmalig etwas anderes trainieren, ohne den Plan zu ändern */
export function TodayOnlyPage({ view: { isAtHome = false } }: { view: ViewOf<'todayOnly'> }) {
  const units = Object.keys(unitTemplates).map(name => createUnit(name, isAtHome));
  return (
    <main>
      <PageHeader title="Heute anders" backTo={{ page: 'training' }} />
      <p className="muted">Gilt nur für heute. Dein aktiver Plan bleibt unverändert.</p>
      <Chips
        options={[
          { value: 'gym', label: 'Gym' },
          { value: 'home', label: 'Zuhause' },
        ]}
        value={isAtHome ? 'home' : 'gym'}
        onChange={location => updateView({ page: 'todayOnly', isAtHome: location === 'home' })}
      />
      <div className="list">
        {units.map(unit => (
          <button type="button" className="row" key={unit.name} onClick={() => startWorkout(unit)}>
            <div>
              <b>{unit.name}</b>
              <span className="muted ellipsis">
                {unit.exercises.map(exercise => exercise.name).join(', ')}
              </span>
            </div>
            <Icon name="play" />
          </button>
        ))}
        <LinkRow
          title="Übungen selbst auswählen"
          onClick={() => goTo({ page: 'exercisePicker', purpose: { type: 'today' }, selectedNames: [] })}
        />
      </div>
    </main>
  );
}
