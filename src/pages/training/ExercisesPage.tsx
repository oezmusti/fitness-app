import { ExerciseRow, MuscleSummary } from '../../components/exerciseRows';
import { Icon } from '../../components/Icon';
import { PageHeader } from '../../components/layout';
import { updateView, type ViewOf } from '../../stores/navigation';
import { ExerciseBrowser } from './ExerciseBrowser';
import { TrainingTabs } from './TrainingTabs';

export const ExercisesPage = ({ view }: { view: ViewOf<'exercises'> }) => (
  <main>
    <PageHeader title="Training" />
    <TrainingTabs value="exercises" />
    <ExerciseBrowser
      filter={view}
      onFilterChange={change => updateView({ page: 'exercises', ...change })}
      renderExercise={({ name }) => (
        <ExerciseRow key={name} name={name} right={<Icon name="next" />}>
          <MuscleSummary exerciseName={name} />
        </ExerciseRow>
      )}
    />
  </main>
);
