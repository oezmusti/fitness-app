/*
  Datentypen der App.
  Tage sind Text wie '2026-12-30' (IsoDate), Monate wie '2026-12' (IsoMonth).
*/

export type IsoDate = string;
export type IsoMonth = string;

/* Training */

export type Muscle =
  | 'Brust'
  | 'Rücken'
  | 'Nacken'
  | 'Unterer Rücken'
  | 'Vordere Schulter'
  | 'Seitliche Schulter'
  | 'Hintere Schulter'
  | 'Bizeps'
  | 'Trizeps'
  | 'Unterarme'
  | 'Bauch'
  | 'Seitlicher Bauch'
  | 'Po'
  | 'Beine vorn'
  | 'Beine hinten'
  | 'Innenschenkel'
  | 'Waden';

export type Equipment = 'machine' | 'cable' | 'free';

/** Was sich bei Kardio eintragen lässt: Dauer, Strecke (km), Tempo (km/h), Steigung (%) und Gerätestufe */
export type CardioField = 'minutes' | 'distance' | 'speed' | 'incline' | 'level';

export interface Exercise {
  name: string;
  slot: string;
  location: 'gym' | 'home' | 'both';
  equipment: Equipment;
  muscles: Partial<Record<Muscle, number>>;
  /** Bei eigenen Übungen darf der Text leer sein. */
  instructions: string;
  hint: string;
  /** Ohne Bild erscheint ein Symbol. */
  image?: string;
  showsSimilarExercise?: boolean;
  /** Ohne Zusatzgewicht: Es zählen die Wiederholungen. */
  isBodyweight?: boolean;
  /** Nur bei Kardio: die Eingabefelder, zuerst immer die Dauer */
  cardioFields?: CardioField[];
}

export interface UnitTemplate {
  slot: string;
  sets: number;
  reps: string;
}

export interface PlannedExercise {
  name: string;
  sets: number;
  /** Zielbereich, zum Beispiel '8–12'. Bei Kardio die Minuten, zum Beispiel '20' */
  reps: string;
  /** Anzahl der Aufwärmsätze, zusätzlich zu sets */
  warmUpSets?: number;
}

export interface TrainingUnit {
  name: string;
  exercises: PlannedExercise[];
}

export interface TrainingPlan {
  id: string;
  name: string;
  units: TrainingUnit[];
}

export interface PerformedSet {
  kg: number;
  reps: number;
}

/** Abschnitt einer Kardio-Übung, zum Beispiel 20 Minuten mit 10 km/h */
export type PerformedInterval = Partial<Record<CardioField, number>> & { minutes: number };

/** Eigene Bewertung nach dem Training */
export type Rating = 'bad' | 'ok' | 'good';

export interface PerformedExercise {
  name: string;
  /** Nur Arbeitssätze. Alle Auswertungen rechnen damit. Bei Kardio leer. */
  sets: PerformedSet[];
  /** Aufwärmsätze stehen getrennt, damit sie in keine Auswertung kommen. */
  warmUpSets?: PerformedSet[];
  /** Nur bei Kardio */
  intervals?: PerformedInterval[];
  rating?: Rating;
}

export interface Workout {
  id: string;
  date: IsoDate;
  unit: string;
  exercises: PerformedExercise[];
  durationMinutes?: number;
  rating?: Rating;
}

/** Satz im laufenden Training. Eingaben bleiben Text, bis das Training beendet ist. */
export interface CurrentSet {
  kg: number | string;
  reps: number | string;
  isDone: boolean;
  isWarmUp?: boolean;
}

/** Kardio-Abschnitt im laufenden Training */
export type CurrentInterval = Partial<Record<CardioField, number | string>> & { isDone: boolean };

export interface CurrentExercise {
  name: string;
  targetReps: string;
  sets: CurrentSet[];
  /** Nur bei Kardio, sets ist dann leer */
  intervals?: CurrentInterval[];
}

/** Laufende Pause, endsAt ist die Uhrzeit in Millisekunden */
export interface Rest {
  seconds: number;
  endsAt: number;
}

export interface CurrentWorkout {
  unit: string;
  exercises: CurrentExercise[];
  /** Uhrzeit in Millisekunden */
  startedAt?: number;
  rest?: Rest;
}

/* Ernährung */

export type Meal = 'Frühstück' | 'Mittag' | 'Abend' | 'Snack';

export interface Nutrition {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Nährwerte gelten für die Menge in grams. */
export interface Food extends Nutrition {
  name: string;
  grams: number;
}

export interface Recipe extends Food {
  id: string;
  minutes: number;
  price?: number;
  equipment: string;
  ingredients: { name: string; grams: number }[];
  seasoning?: string;
  steps: string[];
  tip?: string;
}

/** Selbst angelegtes Produkt oder Gericht */
export interface OwnFood extends Food {
  defaultGrams?: number;
  barcode?: string;
  isDish?: 1;
}

/** Angaben aus der Produktdatenbank pro 100 g. Einzelne Nährwerte können fehlen. */
export interface ScannedFood extends Partial<Nutrition> {
  name: string;
  defaultGrams: number;
}

export interface FoodLogEntry extends Food {
  id: string;
  date: IsoDate;
  meal: Meal;
}

export interface FoodPortion {
  food: Food;
  grams: number;
}

/* Körper */

export type Sex = 'm' | 'w' | 'x';
export type ActivityLevel = 'a' | 'b' | 'c' | 'd';
export type Target = 'ab' | 'halt' | 'auf';

export interface Profile {
  heightCm: number;
  startKg: number;
  startDate: IsoDate;
  sex?: Sex | '';
  birthYear?: number;
  activity?: ActivityLevel | '';
  target?: Target | '';
}

export interface WeightEntry {
  date: IsoDate;
  kg: number;
}

export interface DailyGoal {
  kcal: number;
  protein: number;
  isAutomatic?: boolean;
}

export interface Supplement {
  id: string;
  name: string;
  dose: string;
}

export interface SupplementDay {
  date: IsoDate;
  takenIds: string[];
}

/* Alles, was auf dem Gerät gespeichert wird */

export interface AppData {
  formatVersion: 1;
  plans: TrainingPlan[];
  activePlanId: string;
  workouts: Workout[];
  currentWorkout: CurrentWorkout | null;
  foodLog: FoodLogEntry[];
  ownFoods: OwnFood[];
  ownExercises?: Exercise[];
  weights: WeightEntry[];
  profile?: Profile;
  dailyGoal: DailyGoal;
  isGoalSet?: boolean;
  suggestion: { date: IsoDate; recipeIds: Partial<Record<Meal, string>> } | null;
  /** Pause nach jedem Satz, 0 = aus */
  restSeconds?: number;
  lastBackup?: IsoDate;
  isSample?: boolean;
  supplements?: Supplement[];
  supplementLog?: SupplementDay[];
}
