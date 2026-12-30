/* Pause zwischen zwei Sätzen */
import type { AppData, Rest } from '../types';

const DEFAULT_REST_SECONDS = 90;

export const REST_OFF = 0;
export const REST_OPTIONS = [30, 45, 60, 90, 120, 150, 180, 240, 300];

export const getRestSeconds = ({ restSeconds }: AppData) => restSeconds ?? DEFAULT_REST_SECONDS;

/**
 * Gespeichert wird die Endzeit, nicht die Restzeit. So stimmt der Timer auch noch,
 * wenn das iPhone die App zwischendurch angehalten hat.
 */
export const createRest = (seconds: number, now: number): Rest | undefined =>
  seconds === REST_OFF ? undefined : { seconds, endsAt: now + seconds * 1000 };

export const getRemainingSeconds = ({ endsAt }: Rest, now: number) =>
  Math.max(0, Math.ceil((endsAt - now) / 1000));

/** 90 wird zu "1:30" */
export const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
