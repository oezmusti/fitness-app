import type { AppData } from '../types';

/*
  Übersetzt zwischen den lesbaren Namen im Code und den kurzen Namen im Speicher.

  Auf dem Handy und in allen Backups stehen die Einträge mit kurzen Namen, zum Beispiel "p" für Protein.
  Diese kurzen Namen dürfen sich nicht ändern, sonst passen alte Einträge und Backups nicht mehr.
  Im restlichen Code gibt es deshalb nur die lesbaren Namen links, die kurzen stehen nur hier.

  Neue Felder brauchen hier keinen Eintrag. Was nicht aufgeführt ist, wird unverändert gespeichert.

  Schreibweise:
    lesbarerName: 'kurz'                 einfaches Feld
    lesbarerName: ['kurz', Aufbau]       Feld mit eigenem Aufbau
    object({ … }), list(Aufbau)          Objekt und Liste
    tuple('kg', 'reps')                  Liste mit fester Reihenfolge, im Code ein Objekt
*/

type Shape = ObjectShape | ListShape | TupleShape;
type ObjectShape = { type: 'object'; fields: Fields };
type ListShape = { type: 'list'; entry: Shape };
type TupleShape = { type: 'tuple'; names: string[] };
type Fields = Record<string, string | [shortName: string, shape: Shape]>;

const object = (fields: Fields): ObjectShape => ({ type: 'object', fields });
const list = (entry: Shape): ListShape => ({ type: 'list', entry });
const tuple = (...names: string[]): TupleShape => ({ type: 'tuple', names });

const NUTRITION = { name: 'n', grams: 'g', protein: 'p', carbs: 'kh', fat: 'f' };

const PLAN = object({
  units: ['units', list(object({ exercises: ['ex', list(tuple('name', 'sets', 'reps', 'warmUpSets'))] }))],
});

const WORKOUT = object({
  date: 'd',
  exercises: ['ex', list(object({ name: 'n', sets: ['sets', list(tuple('kg', 'reps'))] }))],
});

const CURRENT_WORKOUT = object({
  exercises: [
    'ex',
    list(object({ name: 'n', targetReps: 'rep', sets: ['sets', list(object({ reps: 'r', isDone: 'ok' }))] })),
  ],
});

const PROFILE = object({
  heightCm: 'cm',
  startKg: 'kg',
  startDate: 'd',
  birthYear: 'by',
  activity: 'act',
  target: 'ziel',
});

const APP_DATA = object({
  formatVersion: 'v',
  plans: ['plans', list(PLAN)],
  activePlanId: 'active',
  workouts: ['log', list(WORKOUT)],
  currentWorkout: ['cur', CURRENT_WORKOUT],
  foodLog: ['food', list(object({ ...NUTRITION, date: 'd' }))],
  ownFoods: ['own', list(object({ ...NUTRITION, defaultGrams: 'def', barcode: 'code', isDish: 'dish' }))],
  weights: ['w', list(object({ date: 'd' }))],
  profile: ['body', PROFILE],
  dailyGoal: ['goal', object({ protein: 'p', isAutomatic: 'auto' })],
  isGoalSet: 'goalset',
  suggestion: ['sug', object({ date: 'd', recipeIds: 'r' })],
  lastBackup: 'bk',
  isSample: 'sample',
});

type Direction = 'toStorage' | 'fromStorage';
type PlainObject = Record<string, unknown>;

function translateObject(value: PlainObject, { fields }: ObjectShape, direction: Direction): PlainObject {
  const translations = new Map<string, { name: string; shape?: Shape }>();
  for (const [readableName, field] of Object.entries(fields)) {
    const [shortName, shape] = Array.isArray(field) ? field : [field];
    if (direction === 'toStorage') translations.set(readableName, { name: shortName, shape });
    else translations.set(shortName, { name: readableName, shape });
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, content]) => {
      const { name, shape } = translations.get(key) ?? { name: key };
      return [name, translate(content, shape, direction)];
    }),
  );
}

/** Fehlende Angaben am Ende fallen weg, so bleiben alte Einträge unverändert. */
function toTuple(value: PlainObject, names: string[]): unknown[] {
  const usedLength = names.findLastIndex(name => value[name] !== undefined) + 1;
  return names.slice(0, usedLength).map(name => value[name]);
}

function translate(value: unknown, shape: Shape | undefined, direction: Direction): unknown {
  if (value === null || typeof value !== 'object' || !shape) return value;
  switch (shape.type) {
    case 'list':
      return (value as unknown[]).map(entry => translate(entry, shape.entry, direction));
    case 'tuple':
      return direction === 'toStorage'
        ? toTuple(value as PlainObject, shape.names)
        : Object.fromEntries((value as unknown[]).map((entry, index) => [shape.names[index], entry]));
    case 'object':
      return translateObject(value as PlainObject, shape, direction);
  }
}

/** Prüft Einträge im Speicherformat, zum Beispiel aus einem Backup. */
function isValidStoredData(storedData: unknown): storedData is PlainObject {
  if (!storedData || typeof storedData !== 'object') return false;
  const { v, plans, goal, ...lists } = storedData as PlainObject;
  return (
    v === 1 &&
    Array.isArray(plans) &&
    plans.length > 0 &&
    ['log', 'food', 'own', 'w'].every(key => Array.isArray(lists[key])) &&
    Number((goal as PlainObject | undefined)?.kcal) > 0
  );
}

/** Liefert null, wenn die Einträge nicht zur App passen. */
export function fromStorageFormat(storedData: unknown): AppData | null {
  if (!isValidStoredData(storedData)) return null;
  return translate(storedData, APP_DATA, 'fromStorage') as AppData;
}

export const toStorageFormat = (appData: AppData): unknown => translate(appData, APP_DATA, 'toStorage');
