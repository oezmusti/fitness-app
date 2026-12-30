import { useState } from 'react';
import { Button, IconButton } from '../../components/buttons';
import { Form, TextField } from '../../components/Form';
import { PageHeader, SectionTitle } from '../../components/layout';
import { updateData, updateDataWithUndo, useAppData } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import type { Supplement } from '../../types';
import { createId } from '../../utils/format';

const removeSupplement = (id: string) =>
  updateDataWithUndo('Supplement gelöscht.', data => {
    data.supplements = data.supplements?.filter(supplement => supplement.id !== id);
  });

function SupplementForm() {
  const [name, setName] = useState('');
  const [dose, setDose] = useState('');

  const saveSupplement = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return showToast('Gib bitte einen Namen ein.');
    updateData(data => {
      data.supplements = [
        ...(data.supplements ?? []),
        { id: createId(), name: trimmedName, dose: dose.trim() },
      ];
    });
    setName('');
    setDose('');
    showToast(`${trimmedName} hinzugefügt.`);
  };

  return (
    <Form onSubmit={saveSupplement}>
      <TextField
        label="Name"
        placeholder="z. B. Kreatin"
        value={name}
        onChange={event => setName(event.target.value)}
      />
      <TextField
        label="Menge pro Tag"
        placeholder="z. B. 5 g"
        value={dose}
        onChange={event => setDose(event.target.value)}
      />
      <Button type="submit">Hinzufügen</Button>
    </Form>
  );
}

const SupplementRow = ({ supplement: { id, name, dose } }: { supplement: Supplement }) => (
  <div className="row">
    <div>
      <b>{name}</b>
      {dose && <span className="muted">{dose}</span>}
    </div>
    <IconButton icon="close" label={`${name} löschen`} isQuiet onClick={() => removeSupplement(id)} />
  </div>
);

/** Legt fest, welche Supplements jeden Tag zum Abhaken erscheinen */
export function EditSubsPage() {
  const { supplements = [] } = useAppData();
  return (
    <main>
      <PageHeader title="Supplements" backTo={{ page: 'subs' }} />
      <SupplementForm />
      {supplements.length > 0 && <SectionTitle title="Jeden Tag" />}
      <div className="list">
        {supplements.map(supplement => (
          <SupplementRow key={supplement.id} supplement={supplement} />
        ))}
      </div>
    </main>
  );
}
