import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';
import { buildUpcomingAgenda } from '@/shared/utils/agenda';
import { addDays, daysBetween, parseDay, startOfToday, toDay } from '@/shared/utils/date';
import { sortByUpcoming } from '@/shared/utils/occurrence';
import { withPetBirthday } from '@/shared/utils/pet';

import { whenSignedIn } from './session-api';
import type { WidgetAgendaItem, WidgetNextDate } from './types';

const AGENDA_DAYS = 60;

function getImportantDates() {
  return unwrap(supabase.from('important_dates').select('id, title, date, repeats_yearly'));
}

export function getNextDateForWidget() {
  return whenSignedIn(async (): Promise<WidgetNextDate | null> => {
    const [next] = sortByUpcoming(await getImportantDates(), startOfToday());
    if (!next?.occurrence) return null;

    return { id: next.id, title: next.title, ...next.occurrence };
  });
}

export function getUpcomingAgendaForWidget(limit: number) {
  return whenSignedIn(async (): Promise<WidgetAgendaItem[]> => {
    const now = new Date();
    const today = startOfToday();
    const until = addDays(today, AGENDA_DAYS);

    const [events, dates, pet] = await Promise.all([
      unwrap(
        supabase
          .from('events')
          .select('id, title, starts_on, ends_on, start_time, end_time, outing_streak')
          .or(`ends_on.gte.${toDay(today)},starts_on.gte.${toDay(today)}`)
          .lte('starts_on', toDay(until)),
      ),
      getImportantDates(),
      unwrap(supabase.from('pets').select('couple_id, name, created_at').maybeSingle()),
    ]);

    return buildUpcomingAgenda(events, withPetBirthday(dates, pet), now, AGENDA_DAYS)
      .slice(0, limit)
      .map((item) => {
        const date = parseDay(item.day);
        return { ...item, date, daysLeft: daysBetween(today, date) };
      });
  });
}
