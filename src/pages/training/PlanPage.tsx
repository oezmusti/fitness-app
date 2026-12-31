import { useState } from 'react';
import { IconButton, LinkRow, TextButton } from '../../components/buttons';
import { ExerciseThumbnail } from '../../components/ExerciseImage';
import { MuscleSummary } from '../../components/exerciseRows';
import { Form, TextField } from '../../components/Form';
import { Icon } from '../../components/Icon';
import { PageHeader, SectionTitle } from '../../components/layout';
import { MuscleFigure } from '../../components/MuscleFigure';
import { ReorderList } from '../../components/ReorderList';
import { unitTemplates } from '../../data/exercises';
import { isCardio } from '../../domain/cardio';
import { createUnit } from '../../domain/exercises';
import { findPlan, formatTarget } from '../../domain/training';
import { updateData, updateDataWithUndo, useAppData } from '../../stores/appData';
import { goTo, resetTo, type ViewOf } from '../../stores/navigation';
import type { AppData, PlannedExercise, TrainingPlan, TrainingUnit } from '../../types';
import { classNames } from '../../utils/dom';
import { getUniqueName, moveEntry, parseNumber } from '../../utils/format';
import { activatePlan } from './activatePlan';
import { exportPlan } from './sharePlan';

const openExercisePicker = (planId: string, unitIndex: number) =>
  goTo({ page: 'exercisePicker', purpose: { type: 'plan', planId, unitIndex }, selectedNames: [] });

function deletePlan(planId: string) {
  resetTo({ page: 'training' });
  updateDataWithUndo('Plan gelöscht.', data => {
    data.plans = data.plans.filter(plan => plan.id !== planId);
    const [firstPlan] = data.plans;
    if (data.activePlanId === planId && firstPlan) data.activePlanId = firstPlan.id;
  });
}

/** Um so viele Minuten ändern Plus und Minus das Ziel bei Kardio. */
const MINUTES_STEP = 5;

interface ExerciseEditorProps {
  exercise: PlannedExercise;
  /** 1 für mehr, -1 für weniger. Ändert die Sätze, bei Kardio die Minuten. */
  onChangeAmount: (change: 1 | -1) => void;
  onToggleWarmUp: () => void;
  onRemove: () => void;
}

const ExerciseEditor = ({ exercise, onChangeAmount, onToggleWarmUp, onRemove }: ExerciseEditorProps) => (
  <div className="row">
    <ExerciseThumbnail name={exercise.name} />
    <div>
      <b>{exercise.name}</b>
      <span className="muted number">{formatTarget(exercise)}</span>
      <MuscleSummary exerciseName={exercise.name} />
      {!isCardio(exercise.name) && (
        <button
          type="button"
          className={classNames('warm-up-toggle', Boolean(exercise.warmUpSets) && 'active')}
          aria-pressed={Boolean(exercise.warmUpSets)}
          aria-label={`Aufwärmsatz für ${exercise.name}`}
          onClick={onToggleWarmUp}
        >
          <Icon name={exercise.warmUpSets ? 'check' : 'plus'} />
          Aufwärmsatz
        </button>
      )}
    </div>
    <IconButton
      icon="minus"
      label={isCardio(exercise.name) ? `${MINUTES_STEP} Minuten weniger` : 'Ein Satz weniger'}
      onClick={() => onChangeAmount(-1)}
    />
    <IconButton
      icon="plus"
      label={isCardio(exercise.name) ? `${MINUTES_STEP} Minuten mehr` : 'Ein Satz mehr'}
      onClick={() => onChangeAmount(1)}
    />
    <IconButton icon="close" label={`${exercise.name} entfernen`} isQuiet onClick={onRemove} />
  </div>
);

interface UnitEditorProps {
  planId: string;
  unit: TrainingUnit;
  unitIndex: number;
}

function UnitEditor({ planId, unit, unitIndex }: UnitEditorProps) {
  const [isReordering, setIsReordering] = useState(false);
  const getUnits = (data: AppData) => findPlan(data, planId)?.units ?? [];

  const changeAmount = (exerciseIndex: number, change: 1 | -1) =>
    updateData(data => {
      const exercise = getUnits(data)[unitIndex]?.exercises[exerciseIndex];
      if (!exercise) return;
      if (isCardio(exercise.name)) {
        const minutes = parseNumber(exercise.reps) + change * MINUTES_STEP;
        exercise.reps = String(Math.max(MINUTES_STEP, minutes));
      } else {
        exercise.sets = Math.max(1, exercise.sets + change);
      }
    });
  const toggleWarmUp = (exerciseIndex: number) =>
    updateData(data => {
      const exercise = getUnits(data)[unitIndex]?.exercises[exerciseIndex];
      if (exercise) exercise.warmUpSets = exercise.warmUpSets ? undefined : 1;
    });
  const removeExercise = (exerciseIndex: number) =>
    updateDataWithUndo('Übung entfernt.', data => {
      getUnits(data)[unitIndex]?.exercises.splice(exerciseIndex, 1);
    });
  const moveExercise = (fromIndex: number, toIndex: number) =>
    updateData(data => {
      moveEntry(getUnits(data)[unitIndex]?.exercises ?? [], fromIndex, toIndex);
    });
  const removeUnit = () =>
    updateDataWithUndo('Einheit entfernt.', data => {
      getUnits(data).splice(unitIndex, 1);
    });

  return (
    <>
      <SectionTitle title={unit.name}>
        <IconButton
          icon="plus"
          label={`Übung zu ${unit.name} hinzufügen`}
          onClick={() => openExercisePicker(planId, unitIndex)}
        />
        <IconButton icon="close" label={`${unit.name} entfernen`} isQuiet onClick={removeUnit} />
      </SectionTitle>
      {unit.exercises.length === 0 ? (
        <p className="muted">Noch keine Übung. Tipp auf das Plus.</p>
      ) : (
        <>
          <MuscleFigure exerciseNames={unit.exercises.map(exercise => exercise.name)} />
          {isReordering ? (
            <ReorderList
              exerciseNames={unit.exercises.map(exercise => exercise.name)}
              onMove={moveExercise}
            />
          ) : (
            <div className="list">
              {unit.exercises.map((exercise, index) => (
                <ExerciseEditor
                  key={index}
                  exercise={exercise}
                  onChangeAmount={change => changeAmount(index, change)}
                  onToggleWarmUp={() => toggleWarmUp(index)}
                  onRemove={() => removeExercise(index)}
                />
              ))}
            </div>
          )}
          {unit.exercises.length > 1 && (
            <TextButton onClick={() => setIsReordering(!isReordering)}>
              {isReordering ? 'Fertig' : 'Reihenfolge ändern'}
            </TextButton>
          )}
        </>
      )}
    </>
  );
}

/** Fertige Vorlagen und ein Feld für eigene Einheiten */
function AddUnitSection({ plan }: { plan: TrainingPlan }) {
  const addUnit = (unit: TrainingUnit) =>
    updateData(data => {
      findPlan(data, plan.id)?.units.push(unit);
    });
  const unitNames = plan.units.map(unit => unit.name);
  const addFromTemplate = (templateName: string) =>
    addUnit({ ...createUnit(templateName), name: getUniqueName(unitNames, templateName) });
  const addOwnUnit = (name: string) => {
    if (!name) return;
    addUnit({ name, exercises: [] });
    openExercisePicker(plan.id, plan.units.length);
  };

  return (
    <>
      <SectionTitle title="Einheit hinzufügen" />
      <div className="list">
        {Object.keys(unitTemplates).map(name => (
          <button type="button" className="row" key={name} onClick={() => addFromTemplate(name)}>
            <div>{name}</div>
            <Icon name="plus" />
          </button>
        ))}
        <Form className="row" onSubmit={({ name = '' }) => addOwnUnit(name.trim())}>
          <div>
            <input
              name="name"
              placeholder="Eigene Einheit, z. B. Arme"
              aria-label="Name der eigenen Einheit"
            />
          </div>
          <IconButton type="submit" icon="plus" label="Eigene Einheit anlegen" />
        </Form>
      </div>
    </>
  );
}

export function PlanPage({ view: { planId } }: { view: ViewOf<'plan'> }) {
  const data = useAppData();
  const plan = findPlan(data, planId);
  if (!plan) return null;

  const rename = (name: string) =>
    updateData(draft => {
      const renamedPlan = findPlan(draft, planId);
      if (renamedPlan) renamedPlan.name = name;
    });

  return (
    <main>
      <PageHeader title="Plan bearbeiten" backTo={{ page: 'training' }}>
        {planId === data.activePlanId ? (
          <span className="muted">Aktiv</span>
        ) : (
          <TextButton onClick={() => activatePlan(plan)}>Aktivieren</TextButton>
        )}
      </PageHeader>
      <div className="form">
        <TextField label="Name" value={plan.name} onChange={event => rename(event.target.value)} />
      </div>
      {plan.units.map((unit, index) => (
        <UnitEditor key={index} planId={planId} unit={unit} unitIndex={index} />
      ))}
      <AddUnitSection plan={plan} />
      {plan.units.length > 0 && (
        <>
          <SectionTitle title="Weitergeben" />
          <div className="list">
            <LinkRow
              title="Plan als Datei teilen"
              description="Enthält nur den Plan, keine Gewichte oder Trainings"
              icon="share"
              onClick={() => exportPlan(plan)}
            />
          </div>
        </>
      )}
      {data.plans.length > 1 && (
        <TextButton className="danger" onClick={() => deletePlan(planId)}>
          Plan löschen
        </TextButton>
      )}
    </main>
  );
}
