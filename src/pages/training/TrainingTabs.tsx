import { SegmentedControl } from '../../components/OptionButtons';
import { goTo } from '../../stores/navigation';

type TrainingTab = 'training' | 'calendar' | 'exercises';

export const TrainingTabs = ({ value }: { value: TrainingTab }) => (
  <SegmentedControl
    options={[
      { value: 'training', label: 'Plan' },
      { value: 'calendar', label: 'Kalender' },
      { value: 'exercises', label: 'Übungen' },
    ]}
    value={value}
    onChange={page => goTo({ page })}
  />
);
