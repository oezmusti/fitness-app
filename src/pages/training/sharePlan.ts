/* Trainingspläne als Datei weitergeben und von anderen übernehmen */
import { isPreview } from '../../config';
import {
  createPlanFileContent,
  createPlanFileName,
  parsePlanFile,
  PlanFileError,
} from '../../domain/planFile';
import { createJsonFile, shareOrDownload } from '../../services/files';
import { getData, updateDataWithUndo } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import type { TrainingPlan } from '../../types';
import { getUniqueName } from '../../utils/format';

export async function exportPlan(plan: TrainingPlan) {
  if (isPreview) return showToast('Pläne teilen geht erst in der fertigen App.');
  await shareOrDownload(createJsonFile(createPlanFileName(plan), createPlanFileContent(plan)));
}

/** Fügt den Plan aus der Datei hinzu. Vorhandene Pläne und der aktive Plan bleiben, wie sie sind. */
export async function importPlan(file: File) {
  try {
    const { plan, newExercises } = parsePlanFile(await file.text());
    const planNames = getData().plans.map(existingPlan => existingPlan.name);
    const name = getUniqueName(planNames, plan.name);
    updateDataWithUndo(`„${name}“ hinzugefügt.`, data => {
      data.plans.push({ ...plan, name });
      if (newExercises.length) data.ownExercises = [...(data.ownExercises ?? []), ...newExercises];
    });
  } catch (error) {
    showToast(error instanceof PlanFileError ? error.message : 'Die Datei lässt sich nicht lesen.');
  }
}
