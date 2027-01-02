import { TextButton } from '../../components/buttons';
import { CheckMark } from '../../components/CheckMark';
import { ExerciseRow, MuscleSummary } from '../../components/exerciseRows';
import { PageHeader } from '../../components/layout';
import { MuscleFigure } from '../../components/MuscleFigure';
import { isCardio } from '../../domain/cardio';
import { findExercise, planExercise } from '../../domain/exercises';
import { createCurrentExercise, createCurrentSets, findPlan } from '../../domain/training';
import { getData, updateData, useAppData } from '../../stores/appData';
import { goTo, type PickerPurpose, type PickerView, updateView, type View } from '../../stores/navigation';
import type { AppData } from '../../types';
import { ExerciseBrowser } from './ExerciseBrowser';
import { startWorkout } from './startWorkout';

function getReturnView(purpose: PickerPurpose): View {
  switch (purpose.type) {
    case 'plan':
      return { page: 'plan', planId: purpose.planId };
    case 'today':
      return { page: 'todayOnly' };
    default:
      return { page: 'workout' };
  }
}

/** Übungen, zu denen die Auswahl hinzukommt. Die Figur zeigt sie mit an. */
function getExistingNames(data: AppData, purpose: PickerPurpose): string[] {
  let existingExercises: { name: string }[] = [];
  if (purpose.type === 'plan') {
    existingExercises = findPlan(data, purpose.planId)?.units[purpose.unitIndex]?.exercises ?? [];
  } else if (purpose.type === 'currentWorkout') {
    existingExercises = data.currentWorkout?.exercises ?? [];
  }
  return existingExercises.map(exercise => exercise.name);
}

function swapExercise(exerciseIndex: number, newName: string) {
  const { workouts } = getData();
  updateData(data => {
    const exercise = data.currentWorkout?.exercises[exerciseIndex];
    if (!data.currentWorkout || !exercise) return;
    // Kardio hat andere Felder als Kraft. Nur zwischen zwei Kardio-Übungen bleibt das Ziel gleich.
    if (isCardio(newName) || exercise.intervals) {
      const planned = planExercise(newName);
      if (isCardio(newName) && exercise.intervals) planned.reps = exercise.targetReps;
      data.currentWorkout.exercises[exerciseIndex] = createCurrentExercise(workouts, planned);
      return;
    }
    exercise.name = newName;
    const warmUpCount = exercise.sets.filter(set => set.isWarmUp).length;
    const count = exercise.sets.length - warmUpCount;
    exercise.sets = createCurrentSets(workouts, newName, count, warmUpCount);
  });
  goTo({ page: 'workout' });
}

function confirmSelection(purpose: PickerPurpose, selectedNames: string[]) {
  const selectedExercises = selectedNames.map(planExercise);
  if (purpose.type === 'today') {
    startWorkout({ name: 'Eigenes Training', exercises: selectedExercises });
    return;
  }
  const { workouts } = getData();
  updateData(data => {
    if (purpose.type === 'plan') {
      findPlan(data, purpose.planId)?.units[purpose.unitIndex]?.exercises.push(...selectedExercises);
    } else {
      const newExercises = selectedExercises.map(exercise => createCurrentExercise(workouts, exercise));
      data.currentWorkout?.exercises.push(...newExercises);
    }
  });
  goTo(getReturnView(purpose));
}

/** Eine Übung im laufenden Training durch eine andere ersetzen */
function SwapExercisePage({ view, exerciseIndex }: { view: PickerView; exerciseIndex: number }) {
  const { currentWorkout } = useAppData();
  const currentName = currentWorkout?.exercises[exerciseIndex]?.name ?? '';
  return (
    <main>
      <PageHeader title="Übung tauschen" backTo={{ page: 'workout' }} />
      <ExerciseBrowser
        filter={view}
        picker={view}
        onFilterChange={change => updateView({ page: 'exercisePicker', ...change })}
        replacedExercise={findExercise(currentName)}
        renderExercise={({ name }) => (
          <ExerciseRow key={name} name={name} onClick={() => swapExercise(exerciseIndex, name)}>
            <MuscleSummary exerciseName={name} />
          </ExerciseRow>
        )}
      />
    </main>
  );
}

/** Mehrere Übungen auswählen */
function SelectExercisesPage({ view }: { view: PickerView }) {
  const { purpose, selectedNames } = view;
  const existingNames = getExistingNames(useAppData(), purpose);

  const toggle = (name: string) =>
    updateView({
      page: 'exercisePicker',
      selectedNames: selectedNames.includes(name)
        ? selectedNames.filter(selectedName => selectedName !== name)
        : [...selectedNames, name],
    });

  return (
    <main>
      <PageHeader title="Übungen wählen" backTo={getReturnView(purpose)}>
        <TextButton
          disabled={selectedNames.length === 0}
          onClick={() => confirmSelection(purpose, selectedNames)}
        >
          {purpose.type === 'today' ? 'Starten' : 'Fertig'} ({selectedNames.length})
        </TextButton>
      </PageHeader>
      <div className="sticky-figure">
        <MuscleFigure exerciseNames={[...existingNames, ...selectedNames]} />
      </div>
      <ExerciseBrowser
        filter={view}
        picker={view}
        onFilterChange={change => updateView({ page: 'exercisePicker', ...change })}
        renderExercise={({ name }) => {
          const isSelected = selectedNames.includes(name);
          return (
            <ExerciseRow
              key={name}
              name={name}
              isSelected={isSelected}
              right={<CheckMark isChecked={isSelected} />}
              onClick={() => toggle(name)}
            >
              <MuscleSummary exerciseName={name} />
            </ExerciseRow>
          );
        }}
      />
    </main>
  );
}

export function ExercisePickerPage({ view }: { view: PickerView }) {
  if (view.purpose.type === 'swap') {
    return <SwapExercisePage view={view} exerciseIndex={view.purpose.exerciseIndex} />;
  }
  return <SelectExercisesPage view={view} />;
}
