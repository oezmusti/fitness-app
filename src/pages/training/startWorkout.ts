import { createCurrentExercise } from '../../domain/training';
import { getData, updateData } from '../../stores/appData';
import { goTo } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { TrainingUnit } from '../../types';

/** Beginnt ein Training mit den Übungen einer Einheit. */
export function startWorkout(unit: TrainingUnit) {
  const { currentWorkout, workouts } = getData();
  if (currentWorkout) {
    showToast('Es läuft schon ein Training. Beende es zuerst.');
  } else {
    updateData(data => {
      data.currentWorkout = {
        unit: unit.name,
        startedAt: Date.now(),
        exercises: unit.exercises.map(exercise => createCurrentExercise(workouts, exercise)),
      };
    });
  }
  goTo({ page: 'workout' });
}
