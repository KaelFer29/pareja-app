import { buildUpcomingAgenda, type AgendaEvent, type AgendaSpecial } from '@/shared/utils/agenda';

const UPCOMING_DAYS = 90;

export function buildUpcoming(events: AgendaEvent[], specials: AgendaSpecial[], now: Date) {
  return buildUpcomingAgenda(events, specials, now, UPCOMING_DAYS);
}
