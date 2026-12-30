import { expect, test } from 'vitest';
import { formatDuration, moveEntry } from './format';

test('zeigt Dauer mit Stunden erst ab einer Stunde', () => {
  expect([5, 60, 90, 300, 3599, 3661].map(formatDuration)).toEqual([
    '0:05',
    '1:00',
    '1:30',
    '5:00',
    '59:59',
    '1:01:01',
  ]);
});

test('verschiebt Einträge nach unten und nach oben', () => {
  const list = ['a', 'b', 'c', 'd'];
  moveEntry(list, 0, 2);
  expect(list).toEqual(['b', 'c', 'a', 'd']);
  moveEntry(list, 3, 0);
  expect(list).toEqual(['d', 'b', 'c', 'a']);
});
