import { SegmentedControl } from '../../components/OptionButtons';
import { goTo, type ViewOf } from '../../stores/navigation';

/** Wechselt zwischen Tagebuch, Supplements und Rezepten. Gewählter Tag und Kategorie bleiben erhalten. */
export const FoodTabs = ({ view }: { view: ViewOf<'foodDiary' | 'subs' | 'recipes'> }) => (
  <SegmentedControl
    options={[
      { value: 'foodDiary', label: 'Tagebuch' },
      { value: 'subs', label: 'Supplements' },
      { value: 'recipes', label: 'Rezepte' },
    ]}
    value={view.page}
    onChange={page => goTo({ page, date: view.date, category: view.category })}
  />
);
