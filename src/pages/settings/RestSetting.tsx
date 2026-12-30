import { SelectField } from '../../components/Form';
import { getRestSeconds, REST_OFF, REST_OPTIONS } from '../../domain/rest';
import { updateData, useAppData } from '../../stores/appData';
import { formatDuration } from '../../utils/format';

const OPTIONS = [
  { value: String(REST_OFF), label: 'Aus' },
  ...REST_OPTIONS.map(seconds => ({ value: String(seconds), label: `${formatDuration(seconds)} Min.` })),
];

export function RestSetting() {
  const restSeconds = getRestSeconds(useAppData());
  return (
    <>
      <div className="form">
        <SelectField
          label="Pause nach jedem Satz"
          options={OPTIONS}
          value={String(restSeconds)}
          onChange={event =>
            updateData(data => {
              data.restSeconds = Number(event.target.value);
            })
          }
        />
      </div>
      <p className="note">
        {restSeconds === REST_OFF
          ? 'Der Pausentimer ist ausgeschaltet.'
          : 'Der Timer startet, wenn du einen Satz abhakst. Tipp darauf, um die Pause zu überspringen.'}
      </p>
    </>
  );
}
