import { daysBetween, formatDay } from './clock.ts';

export type ImportantDateRow = {
  title: string;
  date: string;
  repeats_yearly: boolean;
};

export type UpcomingDate = {
  title: string;
  date: string;
  days_left: number;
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

export function upcomingDates(items: ImportantDateRow[], today: string, limit: number) {
  const upcoming: UpcomingDate[] = [];
  for (const item of items) {
    const date = nextOccurrence(item, today);
    if (date) upcoming.push({ title: item.title, date, days_left: daysBetween(today, date) });
  }
  return upcoming.sort((a, b) => a.days_left - b.days_left).slice(0, limit);
}
