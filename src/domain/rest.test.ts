import { expect, test } from 'vitest';
import type { Rest } from '../types';
import { createEmptyData } from './initialData';
import { createRest, getRemainingSeconds, getRestSeconds, REST_OFF } from './rest';

test('die Restzeit stimmt auch, wenn die App zwischendurch angehalten war', () => {
  const rest = createRest(90, 1_000_000) as Rest;
  expect(getRemainingSeconds(rest, 1_000_000)).toBe(90);
  expect(getRemainingSeconds(rest, 1_060_500)).toBe(30);
  expect(getRemainingSeconds(rest, 9_000_000)).toBe(0);
});

test('ausgeschaltet gibt es keine Pause', () => {
  expect(getRestSeconds({ ...createEmptyData(), restSeconds: REST_OFF })).toBe(REST_OFF);
  expect(createRest(REST_OFF, 0)).toBeUndefined();
});
