import {
  buildAgenda,
  firstDayOfEach,
  type AgendaEvent,
  type AgendaSpecial,
} from '@/shared/utils/agenda';
import { addDays, startOfToday } from '@/shared/utils/date';

const UPCOMING_DAYS = 90;

export function buildUpcoming(events: AgendaEvent[], specials: AgendaSpecial[]) {
  const from = startOfToday();
  return firstDayOfEach(buildAgenda(events, specials, from, addDays(from, UPCOMING_DAYS)));
}
