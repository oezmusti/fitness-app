import { updateData } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import type { TrainingPlan } from '../../types';

export function activatePlan({ id, name }: TrainingPlan) {
  updateData(data => {
    data.activePlanId = id;
  });
  showToast(`„${name}“ ist jetzt aktiv.`);
}
