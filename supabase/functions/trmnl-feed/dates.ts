import { addDays, daysBetween, formatDay } from './clock.ts';

export const AGENDA_DAYS = 60;

export type ImportantDateRow = {
  title: string;
  date: string;
  repeats_yearly: boolean;
};

export type EventRow = {
  title: string;
  starts_on: string;
  ends_on: string | null;
  start_time: string | null;
};

export type UpcomingDate = {
  title: string;
  date: string;
  days_left: number;
};

type AgendaEntry = UpcomingDate & {
  special: boolean;
  startTime: string | null;
};

function dateInYear(original: string, year: number) {
  const [, month, date] = original.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return formatDay(year, month, Math.min(date, lastDay));
}

function nextOccurrence(item: ImportantDateRow, today: string) {
  if (!item.repeats_yearly || daysBetween(today, item.date) >= 0) {
    return daysBetween(today, item.date) >= 0 ? item.date : null;
  }
  const year = Number(today.slice(0, 4));
  const thisYear = dateInYear(item.date, year);
  return daysBetween(today, thisYear) >= 0 ? thisYear : dateInYear(item.date, year + 1);
}

function specialEntry(item: ImportantDateRow, today: string): AgendaEntry | null {
  const date = nextOccurrence(item, today);
  if (!date) return null;
  return {
    title: item.title,
    date,
    days_left: daysBetween(today, date),
    special: true,
    startTime: null,
  };
}

function planEntry(event: EventRow, today: string): AgendaEntry | null {
  const end = event.ends_on ?? event.starts_on;
  if (daysBetween(today, end) < 0) return null;
  const date = daysBetween(today, event.starts_on) >= 0 ? event.starts_on : today;
  return {
    title: event.title,
    date,
    days_left: daysBetween(today, date),
    special: false,
    startTime: date === event.starts_on ? event.start_time : null,
  };
}

function compareEntries(a: AgendaEntry, b: AgendaEntry) {
  if (a.date !== b.date) return a.date.localeCompare(b.date);
  if (a.special !== b.special) return a.special ? -1 : 1;
  return (a.startTime ?? '').localeCompare(b.startTime ?? '');
}

export function upcomingDates(
  events: EventRow[],
  importantDates: ImportantDateRow[],
  today: string,
  limit: number,
): UpcomingDate[] {
  const lastDay = addDays(today, AGENDA_DAYS);
  return [
    ...events.map((event) => planEntry(event, today)),
    ...importantDates.map((item) => specialEntry(item, today)),
  ]
    .filter((entry): entry is AgendaEntry => entry !== null && entry.date <= lastDay)
    .sort(compareEntries)
    .slice(0, limit)
    .map(({ title, date, days_left }) => ({ title, date, days_left }));
}
