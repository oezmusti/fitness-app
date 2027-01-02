import type { ReactNode } from 'react';
import { Button, LinkRow } from '../../components/buttons';
import { SectionTitle } from '../../components/layout';
import { Chips, type Option } from '../../components/OptionButtons';
import { isCardio } from '../../domain/cardio';
import {
  getAllExercises,
  getMainMuscle,
  isOwnExercise,
  MUSCLE_GROUPS,
  type MuscleGroup,
} from '../../domain/exercises';
import { matchesSearch, toSearchWords } from '../../domain/foodSearch';
import { useAppData } from '../../stores/appData';
import { type ExerciseFilterState, goTo, type PickerView } from '../../stores/navigation';
import type { Exercise, Muscle } from '../../types';

type MuscleGroupFilter = NonNullable<ExerciseFilterState['muscleGroup']> | 'all';
type EquipmentFilter = NonNullable<ExerciseFilterState['equipment']> | 'all';

const MUSCLE_GROUP_OPTIONS: Option<MuscleGroupFilter>[] = [
  { value: 'all', label: 'Alle' },
  ...(Object.keys(MUSCLE_GROUPS) as MuscleGroup[]).map(group => ({ value: group, label: group })),
  { value: 'Kardio', label: 'Kardio' },
];

const EQUIPMENT_OPTIONS: Option<EquipmentFilter>[] = [
  { value: 'all', label: 'Alle' },
  { value: 'machine', label: 'Maschine' },
  { value: 'cable', label: 'Kabel' },
  { value: 'free', label: 'Frei' },
  { value: 'home', label: 'Zuhause' },
  { value: 'own', label: 'Eigene' },
];

type SectionName = Muscle | 'Kardio';

const ALL_SECTIONS: SectionName[] = [...Object.values(MUSCLE_GROUPS).flat(), 'Kardio'];

/** Überschrift, unter der eine Übung steht: ihr wichtigster Muskel oder „Kardio“ */
const getSection = (exercise: Exercise): SectionName =>
  isCardio(exercise.name) ? 'Kardio' : getMainMuscle(exercise);

function getSectionsOfGroup(group: ExerciseFilterState['muscleGroup']): SectionName[] {
  if (!group) return ALL_SECTIONS;
  return group === 'Kardio' ? ['Kardio'] : MUSCLE_GROUPS[group];
}

function matchesEquipment(exercise: Exercise, equipment: ExerciseFilterState['equipment']) {
  if (!equipment) return true;
  if (equipment === 'own') return isOwnExercise(exercise.name);
  return equipment === 'home' ? exercise.location !== 'gym' : exercise.equipment === equipment;
}

function filterExercises(
  exercises: Exercise[],
  { search = '', muscleGroup, equipment }: ExerciseFilterState,
) {
  const searchWords = toSearchWords(search);
  const sections = getSectionsOfGroup(muscleGroup);
  return exercises.filter(
    exercise =>
      matchesEquipment(exercise, equipment) &&
      sections.includes(getSection(exercise)) &&
      matchesSearch(
        searchWords,
        [exercise.name, getSection(exercise), ...Object.keys(exercise.muscles)].join(' '),
      ),
  );
}

interface ExerciseGroupProps {
  title: string;
  exercises: Exercise[];
  renderExercise: (exercise: Exercise) => ReactNode;
}

function ExerciseGroup({ title, exercises: groupExercises, renderExercise }: ExerciseGroupProps) {
  if (!groupExercises.length) return null;
  return (
    <>
      <SectionTitle title={title} />
      <div className="list">{groupExercises.map(renderExercise)}</div>
    </>
  );
}

interface ExerciseBrowserProps {
  filter: ExerciseFilterState;
  onFilterChange: (change: ExerciseFilterState) => void;
  renderExercise: (exercise: Exercise) => ReactNode;
  /** Beim Tauschen: Passender Ersatz für diese Übung steht oben. */
  replacedExercise?: Exercise;
  /** In der Auswahl: Eine neu angelegte Übung kommt dorthin zurück. */
  picker?: PickerView;
}

/** Alle Übungen nach Muskeln gruppiert, Kardio am Ende, mit Suche und Filtern */
export function ExerciseBrowser({
  filter,
  onFilterChange,
  renderExercise,
  replacedExercise,
  picker,
}: ExerciseBrowserProps) {
  const { search = '', muscleGroup = 'all', equipment = 'all' } = filter;
  const { ownExercises } = useAppData();
  const foundExercises = filterExercises(getAllExercises(ownExercises), filter).filter(
    exercise => exercise !== replacedExercise,
  );
  const isReplacement = (exercise: Exercise) => exercise.slot === replacedExercise?.slot;
  const otherExercises = foundExercises.filter(exercise => !isReplacement(exercise));
  const createExercise = () => goTo({ page: 'ownExercise', suggestedName: search.trim(), picker });

  return (
    <>
      <input
        value={search}
        placeholder="Übung oder Muskel suchen"
        aria-label="Übung oder Muskel suchen"
        autoComplete="off"
        onChange={event => onFilterChange({ search: event.target.value })}
      />
      <Chips
        options={MUSCLE_GROUP_OPTIONS}
        value={muscleGroup}
        onChange={value => onFilterChange({ muscleGroup: value === 'all' ? undefined : value })}
      />
      <Chips
        options={EQUIPMENT_OPTIONS}
        value={equipment}
        onChange={value => onFilterChange({ equipment: value === 'all' ? undefined : value })}
      />

      <div className="list">
        <LinkRow
          title="Eigene Übung anlegen"
          description="Falls deine Übung hier fehlt"
          icon="plus"
          onClick={createExercise}
        />
      </div>

      <div>
        <ExerciseGroup
          title="Passender Ersatz"
          exercises={foundExercises.filter(isReplacement)}
          renderExercise={renderExercise}
        />
        {ALL_SECTIONS.map(section => (
          <ExerciseGroup
            key={section}
            title={section}
            exercises={otherExercises.filter(exercise => getSection(exercise) === section)}
            renderExercise={renderExercise}
          />
        ))}
        {foundExercises.length === 0 && (
          <div className="empty-state">
            <p className="muted">Keine Übung gefunden.</p>
            <Button onClick={createExercise}>Eigene Übung anlegen</Button>
          </div>
        )}
      </div>
    </>
  );
}
