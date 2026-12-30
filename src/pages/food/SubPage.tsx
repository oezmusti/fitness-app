import { LinkRow } from '../../components/buttons';
import { CheckableRow } from '../../components/CheckableRow';
import { DateSwitcher } from '../../components/DateSwitcher';
import { PageHeader } from '../../components/layout';
import { getTakenIds, toggleTaken } from '../../domain/supplements';
import { updateData, useAppData } from '../../stores/appData';
import { goTo, updateView, type ViewOf } from '../../stores/navigation';
import { addDays, formatDate, today } from '../../utils/dates';
import { FoodTabs } from './FoodTabs';

/** Supplements für jeden Tag abhaken */
export function SubPage({ view }: { view: ViewOf<'subs'> }) {
  const { supplements = [], supplementLog = [] } = useAppData();
  const date = view.date ?? today();
  const isToday = date === today();
  const takenIds = getTakenIds(supplementLog, date);

  const toggleSupplement = (id: string) =>
    updateData(data => {
      data.supplementLog = toggleTaken(data.supplementLog ?? [], date, id);
    });

  return (
    <main>
      <PageHeader title="Essen" />
      <FoodTabs view={view} />
      <DateSwitcher
        label={isToday ? 'Heute' : formatDate(date, { weekday: 'short', day: 'numeric', month: 'long' })}
        previousLabel="Tag zurück"
        nextLabel="Tag vor"
        isLast={isToday}
        onChange={step => updateView({ page: 'subs', date: addDays(date, step) })}
      />
      <div className="list">
        {supplements.map(({ id, name, dose }) => (
          <CheckableRow key={id} isChecked={takenIds.includes(id)} onToggle={() => toggleSupplement(id)}>
            <b>{name}</b>
            {dose && <span className="muted">{dose}</span>}
          </CheckableRow>
        ))}
      </div>
      {supplements.length === 0 && <p className="note">Du hast noch keine Supplements angelegt.</p>}
      <div className="list spaced">
        <LinkRow title="Supplements bearbeiten" onClick={() => goTo({ page: 'editSubs' })} />
      </div>
    </main>
  );
}
