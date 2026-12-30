import { useEffect, useState } from 'react';
import { ProgressBar } from '../../components/numbers';
import { formatDuration, getRemainingSeconds } from '../../domain/rest';
import { useKeepAwake } from '../../hooks/useKeepAwake';
import { updateData, useAppData } from '../../stores/appData';
import { showToast } from '../../stores/toast';
import type { Rest } from '../../types';
import { toPercent } from '../../utils/format';

const UPDATE_INTERVAL = 250;
/** Wer erst viel später zurückkommt, braucht keinen Hinweis mehr. */
const MAX_NOTICE_DELAY = 10 * 60 * 1000;

function endRest() {
  updateData(data => {
    if (data.currentWorkout) delete data.currentWorkout.rest;
  });
}

function Countdown({ rest }: { rest: Rest }) {
  const [now, setNow] = useState(Date.now);
  useKeepAwake();

  useEffect(() => {
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time < rest.endsAt) return;
      clearInterval(timer);
      endRest();
      if (time - rest.endsAt > MAX_NOTICE_DELAY) return;
      showToast('Pause vorbei. Weiter geht’s!');
      // Das iPhone kann im Browser nicht vibrieren, Android schon
      navigator.vibrate?.(300);
    }, UPDATE_INTERVAL);
    return () => clearInterval(timer);
  }, [rest]);

  const remainingSeconds = getRemainingSeconds(rest, now);
  return (
    <button type="button" className="rest-timer" aria-label="Pause überspringen" onClick={endRest}>
      <span>Pause</span>
      <b className="number">{formatDuration(remainingSeconds)}</b>
      <span className="rest-timer-action">Überspringen</span>
      <ProgressBar percent={toPercent(remainingSeconds, rest.seconds)} />
    </button>
  );
}

/** Zählt nach einem abgehakten Satz herunter. Antippen beendet die Pause früher. */
export function RestTimer() {
  const rest = useAppData().currentWorkout?.rest;
  // Durch den key beginnt der Timer bei jedem neuen Satz von vorn
  return rest ? <Countdown key={rest.endsAt} rest={rest} /> : null;
}
