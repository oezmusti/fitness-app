/*
  Aufbau einer Plan-Datei zum Weitergeben. Sie enthält nur den Plan, keine Gewichte oder Trainings.
  Dateien von anderen werden streng geprüft, bevor daraus ein Plan wird.
*/
import type { Exercise, Muscle, PlannedExercise, TrainingPlan, TrainingUnit } from '../types';
import { createId } from '../utils/format';
import { findExercise, isOwnExercise, MUSCLE_GROUPS, SUPPORTING, TRAINED_DIRECTLY } from './exercises';
import { createOwnExercise, MAX_EXERCISE_NAME_LENGTH, MAX_NOTE_LENGTH } from './ownExercises';

const FILE_TYPE = 'boost-plan';
const FILE_VERSION = 1;
const MAX_NAME_LENGTH = 60;
const MAX_REPS_LENGTH = 20;
const MAX_SETS = 99;

/** Die Meldung ist für den Nutzer verständlich formuliert. */
export class PlanFileError extends Error {}

const INVALID_FILE_MESSAGE = 'Das ist keine gültige Plan-Datei aus Boost.';

export function createPlanFileContent({ name, units }: TrainingPlan): string {
  const exerciseNames = new Set(units.flatMap(unit => unit.exercises.map(exercise => exercise.name)));
  // Eigene Übungen kennt das andere Gerät nicht, deshalb kommen sie mit
  const ownExercises = [...exerciseNames].filter(isOwnExercise).map(findExercise);
  const content = {
    type: FILE_TYPE,
    version: FILE_VERSION,
    name,
    units: units.map(unit => ({
      name: unit.name,
      exercises: unit.exercises.map(({ name, sets, reps, warmUpSets }) => ({ name, sets, reps, warmUpSets })),
    })),
    ...(ownExercises.length > 0 && { ownExercises }),
  };
  return JSON.stringify(content, null, 2);
}

/** Dateiname ohne Sonderzeichen, zum Beispiel "boost-plan-push-pull-beine" */
export function createPlanFileName({ name }: TrainingPlan): string {
  const readableName = name
    .toLowerCase()
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
    .replaceAll('ß', 'ss')
    .replaceAll('ı', 'i')
    // Trennt Buchstaben von ihren Akzenten und entfernt die Akzente: ğ wird zu g
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return [FILE_TYPE, readableName].filter(Boolean).join('-');
}

type JsonObject = Record<string, unknown>;

function readObject(value: unknown): JsonObject {
  if (!value || typeof value !== 'object') throw new PlanFileError(INVALID_FILE_MESSAGE);
  return value as JsonObject;
}

function readList(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new PlanFileError(INVALID_FILE_MESSAGE);
  return value;
}

function readText(value: unknown, maxLength: number): string {
  const text = typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
  if (!text) throw new PlanFileError(INVALID_FILE_MESSAGE);
  return text;
}

function readSetCount(value: unknown): number {
  if (!Number.isInteger(value) || Number(value) < 1 || Number(value) > MAX_SETS) {
    throw new PlanFileError(INVALID_FILE_MESSAGE);
  }
  return Number(value);
}

function readExercise(value: unknown): PlannedExercise {
  const { name, sets, reps, warmUpSets } = readObject(value);
  return {
    name: readText(name, MAX_NAME_LENGTH),
    sets: readSetCount(sets),
    reps: readText(reps, MAX_REPS_LENGTH),
    ...(warmUpSets !== undefined && { warmUpSets: readSetCount(warmUpSets) }),
  };
}

const ALL_MUSCLES: string[] = Object.values(MUSCLE_GROUPS).flat();

function readEquipment(equipment: unknown, isBodyweight: unknown) {
  if (isBodyweight === true) return 'none';
  return equipment === 'machine' || equipment === 'cable' ? equipment : 'free';
}

function readOwnExercise(value: unknown): Exercise {
  const { name, location, equipment, muscles, instructions, isBodyweight, cardioFields } = readObject(value);
  const isCardio = cardioFields !== undefined;
  const loads = Object.entries(readObject(muscles));
  const hasValidMuscles = loads.every(
    ([muscle, load]) => ALL_MUSCLES.includes(muscle) && (load === TRAINED_DIRECTLY || load === SUPPORTING),
  );
  const [mainMuscle, ...supportingMuscles] = loads.map(([muscle]) => muscle as Muscle);
  if (!hasValidMuscles || (!isCardio && !mainMuscle)) throw new PlanFileError(INVALID_FILE_MESSAGE);
  return createOwnExercise({
    name: readText(name, MAX_EXERCISE_NAME_LENGTH),
    mainMuscle: isCardio || !mainMuscle ? 'Kardio' : mainMuscle,
    supportingMuscles,
    equipment: readEquipment(equipment, isBodyweight),
    isGymOnly: location === 'gym',
    note: typeof instructions === 'string' ? instructions.slice(0, MAX_NOTE_LENGTH) : '',
  });
}

function readUnit(value: unknown): TrainingUnit {
  const { name, exercises } = readObject(value);
  return { name: readText(name, MAX_NAME_LENGTH), exercises: readList(exercises).map(readExercise) };
}

function parseJson(text: string): JsonObject {
  try {
    return readObject(JSON.parse(text));
  } catch {
    throw new PlanFileError(INVALID_FILE_MESSAGE);
  }
}

export interface PlanFileContent {
  plan: TrainingPlan;
  /** Eigene Übungen aus der Datei, die es auf diesem Gerät noch nicht gibt */
  newExercises: Exercise[];
}

/** Macht aus dem Inhalt einer Plan-Datei einen neuen Plan. Wirft sonst einen PlanFileError. */
export function parsePlanFile(text: string): PlanFileContent {
  const { type, version, name, units, plans, ownExercises = [] } = parseJson(text);
  if (type !== FILE_TYPE) {
    throw new PlanFileError(
      Array.isArray(plans)
        ? 'Das ist ein Backup. Laden kannst du es in den Einstellungen.'
        : INVALID_FILE_MESSAGE,
    );
  }
  if (version !== FILE_VERSION) {
    throw new PlanFileError(
      'Der Plan kommt aus einer neueren Version. Such in den Einstellungen nach Updates.',
    );
  }

  const plan: TrainingPlan = {
    id: createId(),
    name: typeof name === 'string' && name.trim() ? readText(name, MAX_NAME_LENGTH) : 'Neuer Plan',
    units: readList(units).map(readUnit),
  };
  const usedNames = new Set(plan.units.flatMap(unit => unit.exercises.map(exercise => exercise.name)));
  const exercisesByName = new Map(
    readList(ownExercises)
      .map(readOwnExercise)
      .map(exercise => [exercise.name, exercise]),
  );
  const newExercises = [...exercisesByName.values()].filter(
    exercise => usedNames.has(exercise.name) && !findExercise(exercise.name),
  );
  const unknownExercise = plan.units
    .flatMap(unit => unit.exercises)
    .find(exercise => !findExercise(exercise.name) && !exercisesByName.has(exercise.name));
  if (unknownExercise) {
    throw new PlanFileError(
      `Die Übung „${unknownExercise.name}“ gibt es in deiner Version nicht. Such in den Einstellungen nach Updates.`,
    );
  }
  return { plan, newExercises };
}
