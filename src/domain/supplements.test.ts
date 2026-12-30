import { expect, test } from 'vitest';
import { getTakenIds, toggleTaken } from './supplements';

test('hakt ein Supplement ab und wieder zurück', () => {
  const checked = toggleTaken([], '2026-01-01', 'a');
  expect(getTakenIds(checked, '2026-01-01')).toEqual(['a']);
  expect(getTakenIds(toggleTaken(checked, '2026-01-01', 'a'), '2026-01-01')).toEqual([]);
});

test('andere Tage und Supplements bleiben unverändert', () => {
  let log = toggleTaken([], '2026-01-01', 'a');
  log = toggleTaken(log, '2026-01-02', 'a');
  log = toggleTaken(log, '2026-01-02', 'b');
  expect(getTakenIds(log, '2026-01-01')).toEqual(['a']);
  expect(getTakenIds(log, '2026-01-02')).toEqual(['a', 'b']);
});
