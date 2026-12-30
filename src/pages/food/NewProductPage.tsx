import { Button } from '../../components/buttons';
import { Form, TextField } from '../../components/Form';
import { PageHeader } from '../../components/layout';
import { FOOD_SOURCE } from '../../domain/foodSearch';
import { goTo, type ViewOf } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import { parseNumber } from '../../utils/format';
import { getFoodEntryState } from './logFood';
import { saveOwnFood } from './saveOwnFood';

/** Eigenes Produkt anlegen, nach einem Scan schon ausgefüllt */
export function NewProductPage({ view }: { view: ViewOf<'newProduct'> }) {
  const { scannedFood, productName, barcode, date, meal } = view;

  const saveProduct = (values: Record<string, string>) => {
    const name = values.name?.trim();
    if (!name) return;
    const defaultGrams = parseNumber(values.defaultGrams) || 100;
    saveOwnFood({
      name,
      grams: 100,
      defaultGrams,
      barcode: barcode,
      kcal: parseNumber(values.kcal),
      protein: parseNumber(values.protein),
      carbs: parseNumber(values.carbs),
      fat: parseNumber(values.fat),
    });
    goTo({
      page: 'foodItem',
      date,
      meal,
      foodName: name,
      foodSource: FOOD_SOURCE.ownProduct,
      grams: defaultGrams,
    });
    showToast('Produkt gespeichert.');
  };

  return (
    <main>
      <PageHeader title="Eigenes Produkt" backTo={{ page: 'addFood', ...getFoodEntryState(view) }} />
      <p className="muted">
        {scannedFood
          ? 'Werte aus Open Food Facts. Vergleich sie kurz mit der Packung.'
          : 'Name, Kalorien und Protein reichen. Danach findest du es immer wieder.'}
      </p>
      <Form onSubmit={saveProduct}>
        <TextField label="Name" name="name" defaultValue={scannedFood?.name || productName} required />
        <TextField
          label="Kalorien je 100 g"
          name="kcal"
          placeholder="kcal"
          inputMode="decimal"
          defaultValue={scannedFood?.kcal}
          required
        />
        <TextField
          label="Protein je 100 g"
          name="protein"
          placeholder="g"
          inputMode="decimal"
          defaultValue={scannedFood?.protein}
        />
        <TextField
          label="Kohlenhydrate"
          name="carbs"
          placeholder="optional"
          inputMode="decimal"
          defaultValue={scannedFood?.carbs}
        />
        <TextField
          label="Fett"
          name="fat"
          placeholder="optional"
          inputMode="decimal"
          defaultValue={scannedFood?.fat}
        />
        <TextField
          label="Übliche Menge in g"
          name="defaultGrams"
          inputMode="decimal"
          defaultValue={scannedFood?.defaultGrams ?? 100}
        />
        <Button type="submit">Speichern</Button>
      </Form>
    </main>
  );
}
