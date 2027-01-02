import type { IsoDate, IsoMonth } from '../types';

/*
  Datumsangaben werden überall als Text gespeichert:
  ein Tag als '2026-12-30', ein Monat als '2026-12'. So lassen sie sich direkt vergleichen und sortieren.
*/

export const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

export const LONG_DATE: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };

export function toIsoDate(date: Date): IsoDate {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIsoDate(isoDate: IsoDate): Date {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export const today = (): IsoDate => toIsoDate(new Date());

export const toMonth = (isoDate: IsoDate): IsoMonth => isoDate.slice(0, 7);

export const currentMonth = () => toMonth(today());

export function addDays(isoDate: IsoDate, count: number): IsoDate {
  const [year = 0, month = 1, day = 1] = isoDate.split('-').map(Number);
  return toIsoDate(new Date(year, month - 1, day + count));
}

export function addMonths(isoMonth: IsoMonth, count: number): IsoMonth {
  const [year = 0, month = 1] = isoMonth.split('-').map(Number);
  return toMonth(toIsoDate(new Date(year, month - 1 + count, 1)));
}

export const firstDayOfMonth = (isoMonth: IsoMonth): IsoDate => `${isoMonth}-01`;

export const lastDayOfMonth = (isoMonth: IsoMonth): IsoDate =>
  addDays(firstDayOfMonth(addMonths(isoMonth, 1)), -1);

/** Montag = 0, Sonntag = 6 */
export const getWeekdayIndex = (isoDate: IsoDate) => (parseIsoDate(isoDate).getDay() + 6) % 7;

/** Der Montag der Woche, in der dieser Tag liegt */
export const firstDayOfWeek = (isoDate: IsoDate): IsoDate => addDays(isoDate, -getWeekdayIndex(isoDate));

export function formatDate(
  isoDate: IsoDate,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' },
) {
  return parseIsoDate(isoDate).toLocaleDateString('de-DE', options);
}

export const formatMonth = (isoMonth: IsoMonth) =>
  formatDate(firstDayOfMonth(isoMonth), { month: 'long', year: 'numeric' });
