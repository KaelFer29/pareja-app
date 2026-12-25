const TIME_ZONE = 'America/Santiago';
const DAY_MS = 86_400_000;

export type LocalMoment = {
  day: string;
  month: number;
  hour: number;
  time: string;
  iso: string;
};

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function formatOffset(minutes: number) {
  const sign = minutes < 0 ? '-' : '+';
  const absolute = Math.abs(minutes);
  const hours = String(Math.floor(absolute / 60)).padStart(2, '0');
  return `${sign}${hours}:${String(absolute % 60).padStart(2, '0')}`;
}

export function toLocal(instant: Date): LocalMoment {
  const parts = Object.fromEntries(
    formatter.formatToParts(instant).map((part) => [part.type, part.value]),
  );
  const [year, month, day, hour, minute, second] = [
    parts.year,
    parts.month,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  ].map(Number);
  const wallClock = Date.UTC(year, month - 1, day, hour, minute, second);
  const instantSeconds = Math.floor(instant.getTime() / 1000) * 1000;
  const offset = Math.round((wallClock - instantSeconds) / 60_000);
  const date = `${parts.year}-${parts.month}-${parts.day}`;

  return {
    day: date,
    month,
    hour,
    time: `${parts.hour}:${parts.minute}`,
    iso: `${date}T${parts.hour}:${parts.minute}:${parts.second}${formatOffset(offset)}`,
  };
}

function dayNumber(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date) / DAY_MS;
}

export function daysBetween(from: string, to: string) {
  return dayNumber(to) - dayNumber(from);
}

export function formatDay(year: number, month: number, date: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
}

export function addDays(day: string, amount: number) {
  const shifted = new Date((dayNumber(day) + amount) * DAY_MS);
  return formatDay(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate());
}
