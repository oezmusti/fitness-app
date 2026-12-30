import { useState } from 'react';
import { TextButton } from '../../components/buttons';
import { Form, TextField } from '../../components/Form';
import { getUpdatedGoal, getWeightError, setWeight } from '../../domain/body';
import { updateData } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import type { IsoMonth } from '../../types';
import { currentMonth, lastDayOfMonth, today } from '../../utils/dates';
import { formatNumber, parseNumber } from '../../utils/format';

/** Trägt das Gewicht für heute ein. Bei einem früheren Monat gilt es für dessen letzten Tag. */
export function WeightForm({ month = currentMonth() }: { month?: IsoMonth }) {
  const [text, setText] = useState('');

  const saveWeight = () => {
    const kg = parseNumber(text);
    const error = getWeightError(kg);
    if (error) return showToast(error);
    updateData(data => {
      data.weights = setWeight(data.weights, month < currentMonth() ? lastDayOfMonth(month) : today(), kg);
      data.dailyGoal = getUpdatedGoal(data);
    });
    setText('');
    showToast(`${formatNumber(kg)} kg gespeichert.`);
  };

  return (
    <Form className="weight-form" onSubmit={saveWeight}>
      <TextField
        label="Gewicht in kg"
        inputMode="decimal"
        placeholder="0,0"
        value={text}
        onChange={event => setText(event.target.value)}
      />
      <TextButton type="submit">Speichern</TextButton>
    </Form>
  );
}
