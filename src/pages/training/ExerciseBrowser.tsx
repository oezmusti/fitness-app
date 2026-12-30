import type { ReactNode } from 'react';
import { SectionTitle } from '../../components/layout';
import { Chips, type Option } from '../../components/OptionButtons';
import { exercises } from '../../data/exercises';
import { getMainMuscle, MUSCLE_GROUPS, type MuscleGroup } from '../../domain/exercises';
import { matchesSearch, toSearchWords } from '../../domain/foodSearch';
import type { ExerciseFilterState } from '../../stores/navigation';
import type { Exercise, Muscle } from '../../types';

type MuscleGroupFilter = MuscleGroup | 'all';
type EquipmentFilter = NonNullable<ExerciseFilterState['equipment']> | 'all';

const MUSCLE_GROUP_OPTIONS: Option<MuscleGroupFilter>[] = [
  { value: 'all', label: 'Alle' },
  ...(Object.keys(MUSCLE_GROUPS) as MuscleGroup[]).map(group => ({ value: group, label: group })),
];

const EQUIPMENT_OPTIONS: Option<EquipmentFilter>[] = [
  { value: 'all', label: 'Alle' },
  { value: 'machine', label: 'Maschine' },
  { value: 'cable', label: 'Kabel' },
  { value: 'free', label: 'Frei' },
  { value: 'home', label: 'Zuhause' },
];

const ALL_MUSCLES: Muscle[] = Object.values(MUSCLE_GROUPS).flat();

function matchesEquipment(exercise: Exercise, equipment: ExerciseFilterState['equipment']) {
  if (!equipment) return true;
  return equipment === 'home' ? exercise.location !== 'gym' : exercise.equipment === equipment;
}

function filterExercises({ search = '', muscleGroup, equipment }: ExerciseFilterState) {
  const searchWords = toSearchWords(search);
  const muscles: Muscle[] = muscleGroup ? MUSCLE_GROUPS[muscleGroup] : ALL_MUSCLES;
  return exercises.filter(
    exercise =>
      matchesEquipment(exercise, equipment) &&
      muscles.includes(getMainMuscle(exercise)) &&
      matchesSearch(searchWords, `${exercise.name} ${Object.keys(exercise.muscles).join(' ')}`),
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
}

/** Alle Übungen nach Muskeln gruppiert, mit Suche und Filtern */
export function ExerciseBrowser({
  filter,
  onFilterChange,
  renderExercise,
  replacedExercise,
}: ExerciseBrowserProps) {
  const { search = '', muscleGroup = 'all', equipment = 'all' } = filter;
  const foundExercises = filterExercises(filter).filter(exercise => exercise !== replacedExercise);
  const isReplacement = (exercise: Exercise) => exercise.slot === replacedExercise?.slot;
  const otherExercises = foundExercises.filter(exercise => !isReplacement(exercise));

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
      <div>
        <ExerciseGroup
          title="Passender Ersatz"
          exercises={foundExercises.filter(isReplacement)}
          renderExercise={renderExercise}
        />
        {ALL_MUSCLES.map(muscle => (
          <ExerciseGroup
            key={muscle}
            title={muscle}
            exercises={otherExercises.filter(exercise => getMainMuscle(exercise) === muscle)}
            renderExercise={renderExercise}
          />
        ))}
        {foundExercises.length === 0 && <p className="note">Keine Übung gefunden.</p>}
      </div>
    </>
  );
}
