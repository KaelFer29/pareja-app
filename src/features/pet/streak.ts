import { formatDays } from '@/shared/utils/day-count';
import type { PetStats } from '@/shared/utils/pet';

type Streak = Pick<PetStats, 'streak' | 'caredToday'>;

type StreakState = 'active' | 'risk' | 'none';

export const OUTING_EVERY = 7;

export function streakState({ streak, caredToday }: Streak): StreakState {
  if (streak === 0) return 'none';
  return caredToday ? 'active' : 'risk';
}

export function reachesOuting(streak: number) {
  return streak > 0 && streak % OUTING_EVERY === 0;
}

export function streakHint({ streak, caredToday }: Streak) {
  if (streak === 0) return 'Cuídenla hoy para empezar una racha.';
  if (!caredToday) return `Cuídenla hoy para no perder la racha de ${formatDays(streak)}.`;
  if (reachesOuting(streak)) return `¡Cumplieron ${formatDays(streak)} de racha!`;
  const left = OUTING_EVERY - (streak % OUTING_EVERY);
  return left === 1
    ? 'Mañana propone una salida si siguen la racha.'
    : `En ${formatDays(left)} propone una salida.`;
}
