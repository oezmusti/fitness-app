/*
  Gewicht und Bedarf.
  Bedarf: Grundumsatz nach Mifflin-St. Jeor (1990) mal Alltagsfaktor,
  dann Zuschlag oder Abzug je nach Ziel. Nie unter dem Grundumsatz.
*/
import type {
  ActivityLevel,
  AppData,
  DailyGoal,
  IsoDate,
  IsoMonth,
  Profile,
  Sex,
  Target,
  WeightEntry,
} from '../types';

export const ACTIVITY_LEVELS: Record<ActivityLevel, { label: string; factor: number }> = {
  a: { label: 'Meist sitzend, kaum Sport', factor: 1.2 },
  b: { label: 'Sitzend, 1–3 Trainings pro Woche', factor: 1.375 },
  c: { label: 'Viel auf den Beinen oder 3–5 Trainings', factor: 1.55 },
  d: { label: 'Körperliche Arbeit und viel Sport', factor: 1.725 },
};

export const TARGETS: Record<
  Target,
  { label: string; shortLabel: string; factor: number; proteinPerKg: number }
> = {
  ab: { label: 'Abnehmen', shortLabel: 'Abnehmen', factor: 0.85, proteinPerKg: 2 },
  halt: { label: 'Gewicht halten', shortLabel: 'Halten', factor: 1, proteinPerKg: 1.6 },
  auf: { label: 'Muskeln aufbauen', shortLabel: 'Aufbauen', factor: 1.1, proteinPerKg: 1.8 },
};

export const SEXES: Record<Sex, { label: string; basalRateOffset: number }> = {
  m: { label: 'Männlich', basalRateOffset: 5 },
  w: { label: 'Weiblich', basalRateOffset: -161 },
  x: { label: 'Keine Angabe', basalRateOffset: -78 },
};

const MIN_AGE_FOR_FORMULA = 18;
const MIN_HEALTHY_BMI = 18.5;
/** Protein wird höchstens für das Gewicht bei diesem BMI gerechnet. */
const MAX_BMI_FOR_PROTEIN = 30;

const MIN_HEIGHT_CM = 100;
const MAX_HEIGHT_CM = 250;
const MIN_KG = 30;
const MAX_KG = 300;
const MIN_BIRTH_YEAR = 1920;
const MIN_AGE = 10;

export const getCurrentKg = ({ weights, profile }: AppData) => weights.at(-1)?.kg ?? profile?.startKg;

export const calculateBmi = (kg: number, heightCm: number) => kg / (heightCm / 100) ** 2;

/** Letzte Wiegung in einem Monat */
export const getWeightOfMonth = (weights: WeightEntry[], month: IsoMonth) =>
  weights.filter(entry => entry.date.startsWith(month)).at(-1);

/** Fügt eine Wiegung ein. Pro Tag gibt es nur eine. */
export const setWeight = (weights: WeightEntry[], date: IsoDate, kg: number): WeightEntry[] =>
  [...weights.filter(entry => entry.date !== date), { date, kg }].sort((a, b) => (a.date < b.date ? -1 : 1));

/** Ersetzt den alten Startpunkt im Gewichtsverlauf, echte Wiegungen bleiben. */
export function replaceStartWeight(
  weights: WeightEntry[],
  previousProfile: Profile | undefined,
  { startDate, startKg }: Profile,
): WeightEntry[] {
  if (previousProfile?.startKg === startKg && previousProfile.startDate === startDate) return weights;
  const otherWeights = weights.filter(
    ({ date, kg }) => !(date === previousProfile?.startDate && kg === previousProfile.startKg),
  );
  return setWeight(otherWeights, startDate, startKg);
}

/* Eingaben prüfen: liefert eine Meldung oder null */

export const getWeightError = (kg: number) =>
  kg < MIN_KG || kg > MAX_KG ? `Trag ein Gewicht zwischen ${MIN_KG} und ${MAX_KG} kg ein.` : null;

export function getProfileError(profile: Profile, today: IsoDate): string | null {
  const { heightCm, startKg, startDate, birthYear } = profile;
  if (heightCm < MIN_HEIGHT_CM || heightCm > MAX_HEIGHT_CM) {
    return 'Trag deine Größe in cm ein, zum Beispiel 175.';
  }
  const weightError = getWeightError(startKg);
  if (weightError) return weightError;
  if (startDate > today) return 'Das Startdatum darf nicht in der Zukunft liegen.';
  const latestBirthYear = new Date().getFullYear() - MIN_AGE;
  if (birthYear && (birthYear < MIN_BIRTH_YEAR || birthYear > latestBirthYear)) {
    return 'Trag dein Geburtsjahr mit vier Ziffern ein.';
  }
  return null;
}

/* Bedarf */

export interface Needs {
  kg: number;
  basalRate: number;
  dailyNeed: number;
  isUnderweight: boolean;
  targetLabel: string;
  proteinPerKg: number;
  kcal: number;
  protein: number;
}

export type NeedsResult =
  { status: 'incomplete' } | { status: 'minor' } | { status: 'calculated'; needs: Needs };

export function calculateNeeds(data: AppData): NeedsResult {
  const { profile } = data;
  const kg = getCurrentKg(data);
  if (!profile?.birthYear || !profile.sex || !profile.activity || !profile.target || !kg) {
    return { status: 'incomplete' };
  }
  const age = new Date().getFullYear() - profile.birthYear;
  if (age < MIN_AGE_FOR_FORMULA) return { status: 'minor' };

  const { heightCm, sex, activity } = profile;
  const isUnderweight = profile.target === 'ab' && calculateBmi(kg, heightCm) < MIN_HEALTHY_BMI;
  const { shortLabel, factor, proteinPerKg } = TARGETS[isUnderweight ? 'halt' : profile.target];
  const basalRate = 10 * kg + 6.25 * heightCm - 5 * age + SEXES[sex].basalRateOffset;
  const dailyNeed = basalRate * ACTIVITY_LEVELS[activity].factor;
  const kgForProtein = Math.min(kg, MAX_BMI_FOR_PROTEIN * (heightCm / 100) ** 2);

  return {
    status: 'calculated',
    needs: {
      kg,
      basalRate,
      dailyNeed,
      isUnderweight,
      targetLabel: shortLabel,
      proteinPerKg,
      kcal: Math.round(Math.max(basalRate, dailyNeed * factor) / 10) * 10,
      protein: Math.round((kgForProtein * proteinPerKg) / 5) * 5,
    },
  };
}

/** Das Tagesziel, bei automatischer Berechnung angepasst an Gewicht und Profil */
export function getUpdatedGoal(data: AppData): DailyGoal {
  const result = calculateNeeds(data);
  if (!data.dailyGoal.isAutomatic || result.status !== 'calculated') return data.dailyGoal;
  return { kcal: result.needs.kcal, protein: result.needs.protein, isAutomatic: true };
}
