import { daysBetween, parseDay } from '@/shared/utils/date';

export type DueStatus = 'overdue' | 'soon' | 'later';

const SOON_DAYS = 1;

export function describeDue(dueOn: string, today: Date) {
  const due = parseDay(dueOn);
  const daysLeft = daysBetween(today, due);
  const status: DueStatus = daysLeft < 0 ? 'overdue' : daysLeft <= SOON_DAYS ? 'soon' : 'later';
  if (daysLeft === 0) return { label: 'Hoy', status };
  if (daysLeft === 1) return { label: 'Mañana', status };
  const label = due.toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');
  return { label, status };
}
