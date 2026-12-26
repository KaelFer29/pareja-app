import { capitalize } from './capitalize';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const CHILE_TZ = 'America/Santiago';

const LONG_DATE: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};

const CHILE_LONG_DATE: Intl.DateTimeFormatOptions = {
  ...LONG_DATE,
  timeZone: CHILE_TZ,
};

const CHILE_DATE_TIME: Intl.DateTimeFormatOptions = {
  timeZone: CHILE_TZ,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
};

const CHILE_DATE_TIME_SHORT: Intl.DateTimeFormatOptions = {
  timeZone: CHILE_TZ,
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
};

export function formatLongDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('es', CHILE_LONG_DATE);
}

export function formatChileDateTime(isoDate: string) {
  return new Date(isoDate).toLocaleString('es-CL', CHILE_DATE_TIME);
}

export function formatChileWeekdayDay(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('es', {
    timeZone: CHILE_TZ,
    weekday: 'long',
    day: 'numeric',
  });
}

export function formatChileDateTimeShort(isoDate: string) {
  return new Date(isoDate).toLocaleString('es-CL', CHILE_DATE_TIME_SHORT).replace('.', '');
}

export function formatRelative(isoDate: string, now = new Date()) {
  const elapsed = now.getTime() - new Date(isoDate).getTime();
  if (elapsed < MINUTE_MS) return 'hace un momento';
  if (elapsed < HOUR_MS) return `hace ${Math.floor(elapsed / MINUTE_MS)} min`;
  if (elapsed < DAY_MS) return `hace ${Math.floor(elapsed / HOUR_MS)} h`;
  return `el ${formatLongDate(isoDate)}`;
}

export function parseDay(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

export function toDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

const CHILE_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: CHILE_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function toChileDay(isoDate: string) {
  return CHILE_DAY.format(new Date(isoDate));
}

export function toChileDate(isoDate: string) {
  return parseDay(toChileDay(isoDate));
}

export function chileMonth(date: Date) {
  return Number(date.toLocaleString('en-US', { timeZone: CHILE_TZ, month: 'numeric' }));
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function daysBetween(from: Date, to: Date) {
  const fromUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toUtc - fromUtc) / DAY_MS);
}

export function formatDay(day: string) {
  return parseDay(day).toLocaleDateString('es', LONG_DATE);
}

export function formatDayWithoutYear(date: Date) {
  return date.toLocaleDateString('es', { day: 'numeric', month: 'long' });
}

export function formatDayShort(date: Date) {
  return date.toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');
}

export function formatWeekday(date: Date) {
  return capitalize(
    date.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }),
  );
}

export function formatMonthYear(date: Date) {
  return capitalize(date.toLocaleDateString('es', { month: 'long', year: 'numeric' }));
}

export function formatTime(time: string) {
  return time.slice(0, 5);
}

export function timeToDate(time: string, base = new Date()) {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), hours, minutes);
}

export function dateToTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function formatMonthShort(date: Date) {
  return date.toLocaleDateString('es', { month: 'short' }).replace('.', '').toUpperCase();
}
