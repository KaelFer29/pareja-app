const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function formatDays(count: number) {
  return count === 1 ? '1 día' : `${count} días`;
}

export function nameNearDay(daysLeft: number) {
  if (daysLeft === 0) return 'Hoy';
  if (daysLeft === 1) return 'Mañana';
  return null;
}

export function formatDaysLeft(daysLeft: number) {
  return nameNearDay(daysLeft) ?? `En ${formatDays(daysLeft)}`;
}

export function formatNearDay(date: Date, daysLeft: number) {
  return nameNearDay(daysLeft) ?? `${WEEKDAYS[date.getDay()]} ${date.getDate()}`;
}
