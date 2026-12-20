import { buildAgenda, type AgendaEvent, type AgendaSpecial } from '@/shared/utils/agenda';
import { addDays, startOfToday } from '@/shared/utils/date';

const UPCOMING_DAYS = 90;

export function buildUpcoming(events: AgendaEvent[], specials: AgendaSpecial[]) {
  const from = startOfToday();
  const seen = new Set<string>();
  return buildAgenda(events, specials, from, addDays(from, UPCOMING_DAYS)).filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
