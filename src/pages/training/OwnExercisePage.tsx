import { useState } from 'react';
import { Button, TextButton } from '../../components/buttons';
import { Form, SelectField, TextField } from '../../components/Form';
import { PageHeader } from '../../components/layout';
import { MultiSelectField } from '../../components/MultiSelectField';
import { MuscleLoadFigure } from '../../components/MuscleFigure';
import type { Option } from '../../components/OptionButtons';
import {
  findExercise,
  getMainMuscle,
  getMuscleLoads,
  MUSCLE_GROUPS,
  SUPPORTING,
  TRAINED_DIRECTLY,
} from '../../domain/exercises';
import {
  createOwnExercise,
  deleteOwnExercise,
  MAX_EXERCISE_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  type OwnExerciseInput,
  saveOwnExercise,
} from '../../domain/ownExercises';
import { getData, updateData, updateDataWithUndo } from '../../stores/appData';
import { goTo, type PickerView, resetTo, type ViewOf } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { Exercise, Muscle } from '../../types';

type MainMuscle = OwnExerciseInput['mainMuscle'];
type EquipmentChoice = OwnExerciseInput['equipment'];

const ALL_MUSCLES: Muscle[] = Object.values(MUSCLE_GROUPS).flat();

const EQUIPMENT_OPTIONS: Option<EquipmentChoice>[] = [
  { value: 'machine', label: 'Maschine' },
  { value: 'cable', label: 'Kabel' },
  { value: 'free', label: 'Freie Gewichte' },
  { value: 'none', label: 'Ohne Gewicht' },
];

const LOCATION_OPTIONS: Option<'gym' | 'both'>[] = [
  { value: 'gym', label: 'Nur im Gym' },
  { value: 'both', label: 'Auch zuhause' },
];

const toOption = <Value extends string>(value: Value) => ({ value, label: value });

/** Kraft und Kardio speichern verschiedene Werte, deshalb lässt sich das später nicht mehr wechseln. */
function getMuscleOptions(exercise: Exercise | undefined): Option<MainMuscle>[] {
  if (!exercise) return [...ALL_MUSCLES, 'Kardio' as const].map(toOption);
  return exercise.cardioFields ? [toOption('Kardio')] : ALL_MUSCLES.map(toOption);
}

function getInitialMuscle(exercise: Exercise | undefined): MainMuscle | '' {
  if (!exercise) return '';
  return exercise.cardioFields ? 'Kardio' : getMainMuscle(exercise);
}

/** Zurück zur Auswahl. Die neue Übung ist dort schon ausgewählt, beim Tauschen steht sie in der Suche. */
function returnToPicker(picker: PickerView, name: string) {
  const isSwap = picker.purpose.type === 'swap';
  goTo({
    page: 'exercisePicker',
    purpose: picker.purpose,
    selectedNames: isSwap ? [] : [...picker.selectedNames, name],
    search: isSwap ? name : '',
  });
}

function deleteExercise(name: string) {
  if (getData().currentWorkout?.exercises.some(exercise => exercise.name === name)) {
    showToast('Die Übung ist Teil des laufenden Trainings. Beende es zuerst.');
    return;
  }
  resetTo({ page: 'exercises' });
  updateDataWithUndo('Übung gelöscht.', data => deleteOwnExercise(data, name));
}

/** Gewählte Muskeln mit ihrer Belastung für die Figur */
function getSelectedLoads(mainMuscle: MainMuscle | '', supportingMuscles: Muscle[]): Map<Muscle, number> {
  if (!mainMuscle || mainMuscle === 'Kardio') return new Map();
  return new Map([
    ...supportingMuscles.map(muscle => [muscle, SUPPORTING] as const),
    [mainMuscle, TRAINED_DIRECTLY],
  ]);
}

/** Eigene Übung anlegen oder bearbeiten */
export function OwnExercisePage({ view }: { view: ViewOf<'ownExercise'> }) {
  const { exerciseName, suggestedName, picker } = view;
  const exercise = exerciseName ? findExercise(exerciseName) : undefined;
  const [mainMuscle, setMainMuscle] = useState(() => getInitialMuscle(exercise));
  const [supportingMuscles, setSupportingMuscles] = useState<Muscle[]>(() =>
    exercise
      ? getMuscleLoads(exercise.name)
          .slice(1)
          .map(([muscle]) => muscle)
      : [],
  );

  const isCardio = mainMuscle === 'Kardio';

  const changeMainMuscle = (muscle: MainMuscle) => {
    setMainMuscle(muscle);
    setSupportingMuscles(muscles => (muscle === 'Kardio' ? [] : muscles.filter(entry => entry !== muscle)));
  };

  const save = (values: Record<string, string>) => {
    const name = values.name?.trim();
    if (!name) return showToast('Gib der Übung einen Namen.');
    if (!mainMuscle) return showToast('Wähle aus, was die Übung trainiert.');
    if (name !== exerciseName && findExercise(name)) return showToast(`„${name}“ gibt es schon.`);

    const newExercise = createOwnExercise({
      name,
      mainMuscle,
      supportingMuscles,
      equipment: values.equipment as EquipmentChoice,
      isGymOnly: values.location === 'gym',
      note: values.note ?? '',
    });
    updateData(data => saveOwnExercise(data, newExercise, exerciseName));
    if (picker) returnToPicker(picker, name);
    else goTo({ page: 'exercise', exerciseName: name });
    showToast('Übung gespeichert.');
  };

  return (
    <main>
      <PageHeader
        title={exercise ? 'Übung bearbeiten' : 'Eigene Übung'}
        backTo={picker ?? { page: 'exercises' }}
      />
      <div className="sticky-figure">
        <MuscleLoadFigure
          loads={getSelectedLoads(mainMuscle, supportingMuscles)}
          emptyText={isCardio ? 'Kardio zählt Minuten statt Muskeln.' : 'Wähle aus, was die Übung trainiert.'}
        />
      </div>
      <Form onSubmit={save}>
        <TextField
          label="Name"
          name="name"
          placeholder="z. B. Beinpresse einbeinig"
          maxLength={MAX_EXERCISE_NAME_LENGTH}
          defaultValue={exerciseName ?? suggestedName}
          required
        />
        <SelectField
          label="Trainiert"
          name="mainMuscle"
          options={getMuscleOptions(exercise)}
          value={mainMuscle}
          onChange={event => changeMainMuscle(event.target.value as MainMuscle)}
          required
        />
        <MultiSelectField
          label="Zusatz"
          placeholder={isCardio ? 'nicht bei Kardio' : 'optional'}
          options={ALL_MUSCLES.filter(muscle => muscle !== mainMuscle).map(toOption)}
          values={supportingMuscles}
          onChange={setSupportingMuscles}
          disabled={!mainMuscle || isCardio}
        />
        <SelectField
          label="Gerät"
          name="equipment"
          options={EQUIPMENT_OPTIONS}
          defaultValue={exercise?.isBodyweight ? 'none' : (exercise?.equipment ?? 'machine')}
        />
        <SelectField
          label="Ort"
          name="location"
          options={LOCATION_OPTIONS}
          defaultValue={exercise?.location ?? 'gym'}
        />
        <TextField
          label="Notiz"
          name="note"
          placeholder="optional, z. B. Sitz auf Stufe 4"
          maxLength={MAX_NOTE_LENGTH}
          defaultValue={exercise?.instructions}
        />
        <Button type="submit">Speichern</Button>
      </Form>
      {exerciseName && (
        <TextButton className="danger" onClick={() => deleteExercise(exerciseName)}>
          Übung löschen
        </TextButton>
      )}
    </main>
  );
}
