import { Button } from '../../components/buttons';
import { Form, TextField } from '../../components/Form';
import { PageHeader } from '../../components/layout';
import { isPreview } from '../../config';
import { FOOD_SOURCE } from '../../domain/foodSearch';
import { fetchProduct } from '../../services/openFoodFacts';
import { getData } from '../../stores/appData';
import { type FoodEntryState, goTo, useNavigation, type ViewOf } from '../../stores/navigation';
import { hideToast, showToast } from '../../stores/toast';
import { BarcodeCamera } from './BarcodeCamera';
import { getFoodEntryState } from './logFood';

const MIN_CODE_LENGTH = 8;

const removeNonDigits = (text: string) => text.replace(/\D/g, '');

async function openProduct(code: string, entryState: FoodEntryState) {
  const barcode = removeNonDigits(code);
  const ownFood = getData().ownFoods.find(food => food.barcode === barcode);
  if (ownFood) {
    return goTo({
      ...entryState,
      page: 'foodItem',
      foodName: ownFood.name,
      foodSource: FOOD_SOURCE.ownProduct,
      grams: ownFood.defaultGrams || 100,
    });
  }
  if (isPreview) return showToast('Die Produktsuche läuft erst in der fertigen App.');

  showToast('Suche Produkt …');
  const { visitId } = useNavigation.getState();
  let product;
  try {
    product = await fetchProduct(barcode);
  } catch {
    return showToast('Keine Verbindung zu Open Food Facts. Versuch es später noch einmal.');
  }
  const hasLeftPage = useNavigation.getState().visitId !== visitId;
  if (hasLeftPage) return;

  if (product.food) hideToast();
  else showToast('Nicht gefunden oder ohne Nährwerte. Trag es einmal selbst ein.');
  goTo({
    ...entryState,
    page: 'newProduct',
    barcode,
    productName: product.name,
    scannedFood: product.food,
  });
}

export function BarcodePage({ view }: { view: ViewOf<'barcode'> }) {
  const entryState = getFoodEntryState(view);
  const submitCode = (code: string) => {
    if (removeNonDigits(code).length < MIN_CODE_LENGTH) {
      return showToast('Die Nummer hat 8 bis 13 Ziffern.');
    }
    openProduct(code, entryState);
  };
  return (
    <main>
      <PageHeader title="Barcode" backTo={{ page: 'addFood', ...entryState }} />
      <BarcodeCamera onCode={code => openProduct(code, entryState)} />
      <Form onSubmit={({ code = '' }) => submitCode(code)}>
        <TextField label="Nummer" name="code" inputMode="numeric" placeholder="8 bis 13 Ziffern" />
        <Button type="submit">Produkt suchen</Button>
      </Form>
      <p className="note">
        Nährwerte von <a href="https://de.openfoodfacts.org">Open Food Facts</a> (ODbL), gepflegt von
        Freiwilligen.
      </p>
    </main>
  );
}
