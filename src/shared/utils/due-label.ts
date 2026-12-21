import { colors, type Swatch } from '@/shared/theme';

import { daysBetween, parseDay } from './date';

export type DueStatus = 'overdue' | 'soon' | 'later';

const SOON_DAYS = 1;

export const DUE_TONES: Record<DueStatus, Swatch> = {
  overdue: { strong: colors.danger, soft: colors.dangerSoft },
  soon: { strong: colors.primaryPressed, soft: colors.primarySoft },
  later: { strong: colors.accent, soft: colors.accentSoft },
};

export function describeDue(dueOn: string, today: Date) {
  const due = parseDay(dueOn);
  const daysLeft = daysBetween(today, due);
  const status: DueStatus = daysLeft < 0 ? 'overdue' : daysLeft <= SOON_DAYS ? 'soon' : 'later';
  if (daysLeft === 0) return { label: 'Hoy', status };
  if (daysLeft === 1) return { label: 'Mañana', status };
  const label = due.toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');
  return { label, status };
}
