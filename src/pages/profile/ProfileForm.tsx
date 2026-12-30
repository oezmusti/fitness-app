import { Button } from '../../components/buttons';
import { Form, SelectField, TextField } from '../../components/Form';
import { SectionTitle } from '../../components/layout';
import {
  ACTIVITY_LEVELS,
  calculateNeeds,
  getProfileError,
  getUpdatedGoal,
  replaceStartWeight,
  SEXES,
  TARGETS,
} from '../../domain/body';
import { getData, updateData, useAppData } from '../../stores/appData';
import { goBack } from '../../stores/navigation';
import { showToast } from '../../stores/toast';
import type { ActivityLevel, Profile, Sex, Target } from '../../types';
import { today } from '../../utils/dates';
import { formatNumber, parseNumber } from '../../utils/format';

const toOptions = <Value extends string>(entries: Record<Value, { label: string }>) =>
  (Object.keys(entries) as Value[]).map(value => ({ value, label: entries[value].label }));

const readProfile = (values: Record<string, string>): Profile => ({
  heightCm: parseNumber(values.heightCm),
  startKg: parseNumber(values.startKg),
  startDate: values.startDate || today(),
  sex: (values.sex ?? '') as Sex | '',
  birthYear: parseNumber(values.birthYear),
  activity: (values.activity ?? '') as ActivityLevel | '',
  target: (values.target ?? '') as Target | '',
});

/** Haben sich Angaben geändert, aus denen der Bedarf berechnet wird? */
function hasNewDetails(profile: Profile, previousProfile: Profile | undefined) {
  const keys = ['sex', 'birthYear', 'activity', 'target'] as const;
  return !previousProfile || keys.some(key => (previousProfile[key] || '') !== (profile[key] || ''));
}

function saveProfile(values: Record<string, string>) {
  const profile = readProfile(values);
  const error = getProfileError(profile, today());
  if (error) return showToast(error);

  const { profile: previousProfile } = getData();
  updateData(data => {
    data.weights = replaceStartWeight(data.weights, previousProfile, profile);
    data.profile = profile;
    if (hasNewDetails(profile, previousProfile) && calculateNeeds(data).status === 'calculated') {
      data.dailyGoal.isAutomatic = true;
      data.isGoalSet = true;
    }
    data.dailyGoal = getUpdatedGoal(data);
  });
  if (!previousProfile) goBack({ page: 'today' });

  const { dailyGoal } = getData();
  const isCalculated = dailyGoal.isAutomatic && calculateNeeds(getData()).status === 'calculated';
  showToast(
    isCalculated
      ? `Gespeichert. Dein Ziel: ${formatNumber(dailyGoal.kcal, 0)} kcal, ${dailyGoal.protein} g Protein.`
      : 'Profil gespeichert.',
  );
}

export function ProfileForm() {
  const { profile, weights } = useAppData();
  const startKg = profile?.startKg ?? weights[0]?.kg;
  return (
    <>
      <SectionTitle title="Dein Profil" />
      <Form onSubmit={saveProfile}>
        <TextField
          label="Größe in cm"
          name="heightCm"
          placeholder="z. B. 175"
          inputMode="decimal"
          defaultValue={profile && formatNumber(profile.heightCm)}
        />
        <TextField
          label="Startgewicht in kg"
          name="startKg"
          placeholder="z. B. 80"
          inputMode="decimal"
          defaultValue={startKg && formatNumber(startKg, 2)}
        />
        <TextField
          label="Startdatum"
          name="startDate"
          type="date"
          max={today()}
          defaultValue={profile?.startDate ?? weights[0]?.date ?? today()}
        />
        <SelectField
          label="Geschlecht"
          name="sex"
          options={toOptions(SEXES)}
          defaultValue={profile?.sex ?? ''}
        />
        <TextField
          label="Geburtsjahr"
          name="birthYear"
          placeholder="z. B. 1995"
          inputMode="numeric"
          maxLength={4}
          defaultValue={profile?.birthYear || ''}
        />
        <SelectField
          label="Alltag"
          name="activity"
          options={toOptions(ACTIVITY_LEVELS)}
          defaultValue={profile?.activity ?? ''}
        />
        <SelectField
          label="Ziel"
          name="target"
          options={toOptions(TARGETS)}
          defaultValue={profile?.target ?? ''}
        />
        <Button type="submit">Profil speichern</Button>
      </Form>
    </>
  );
}
