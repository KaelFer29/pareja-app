import { buildUpcoming } from '@/features/calendar/upcoming';
import type { Tables } from '@/shared/lib/database.types';
import type { AgendaEvent } from '@/shared/utils/agenda';
import { daysBetween, parseDay } from '@/shared/utils/date';
import { getPetStats, stageLabel, withPetBirthday } from '@/shared/utils/pet';
import { petSeason } from '@/shared/utils/pet-season';

import { toLocal } from '../../supabase/functions/trmnl-feed/clock';
import { AGENDA_DAYS, upcomingDates } from '../../supabase/functions/trmnl-feed/dates';
import {
  getPetStats as getFeedPetStats,
  petBirthdays as getFeedPetBirthdays,
} from '../../supabase/functions/trmnl-feed/pet';
import { petSeason as getFeedPetSeason } from '../../supabase/functions/trmnl-feed/season';
import { eventRow, importantDateRow, petRow } from '../support/database';

const HOUR_MS = 3_600_000;
const HOURS_CHECKED = 24 * 40;
const DAYS_CHECKED = 400;
const CHECKS_PER_DAY = 8;
const SHOWN_DATES = 3;

function petAt(now: Date, hour: number, xp: number): Tables<'pets'> {
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * HOUR_MS);
  return petRow({
    xp,
    fullness: hour % 101,
    happiness: (hour * 7) % 101,
    updated_at: hoursAgo(hour % 30).toISOString(),
    last_care_on: toLocal(hoursAgo(hour % 60)).day,
  });
}

function appSummary(pet: Tables<'pets'>, now: Date) {
  const { level, stage, mood, streak, caredToday, fullness, happiness } = getPetStats(pet, now);
  return {
    level,
    stage,
    mood,
    streak,
    caredToday,
    stageLabel: stageLabel(stage),
    fullness: Math.round(fullness),
    happiness: Math.round(happiness),
  };
}

test.each([0, 299, 300, 700, 1500])(
  'the pet with %i points is the same in the app and on the screen, hour by hour',
  (xp) => {
    for (let hour = 0; hour < HOURS_CHECKED; hour++) {
      const now = new Date(Date.UTC(2026, 7, 20, 0, 7) + hour * HOUR_MS);
      const pet = petAt(now, hour, xp);
      expect(getFeedPetStats(pet, now, toLocal(now))).toEqual(appSummary(pet, now));
    }
  },
);

test('the next plans are the same for more than a year', () => {
  const events: AgendaEvent[] = [
    eventRow(),
    eventRow({ id: 'trip', title: 'Viaje', starts_on: '2026-12-28', ends_on: '2027-01-03' }),
    eventRow({ id: 'early', title: 'Desayuno', start_time: '09:00:00', end_time: '10:30:00' }),
    eventRow({ id: 'open', title: 'Paseo', start_time: '12:00:00', end_time: null }),
    eventRow({
      id: 'camp',
      title: 'Campamento',
      starts_on: '2026-12-20',
      ends_on: '2026-12-24',
      end_time: '15:00:00',
    }),
    eventRow({ id: 'all-day', title: 'Feriado', start_time: null, end_time: null }),
    eventRow({ id: 'winter', title: 'Nieve', starts_on: '2027-07-15' }),
  ];
  const pet = petRow();
  const dates = [
    importantDateRow(),
    importantDateRow({ id: 'leap', title: 'Cumpleaños', date: '1996-02-29' }),
    importantDateRow({ id: 'once', title: 'Mudanza', date: '2027-03-01', repeats_yearly: false }),
    importantDateRow({ id: 'christmas', title: 'Navidad', date: '2020-12-24' }),
  ];
  const specials = withPetBirthday(dates, pet);

  for (let step = 0; step < DAYS_CHECKED * CHECKS_PER_DAY; step++) {
    const now = new Date(2026, 9, 1, step * (24 / CHECKS_PER_DAY));
    jest.setSystemTime(now);
    const local = toLocal(now);
    const app = buildUpcoming(events, specials, now)
      .filter((item) => daysBetween(parseDay(local.day), parseDay(item.day)) <= AGENDA_DAYS)
      .slice(0, SHOWN_DATES)
      .map(({ title, day: date }) => ({ title, date }));
    const feed = upcomingDates(
      events as Tables<'events'>[],
      [...dates, ...getFeedPetBirthdays(pet)],
      local,
      SHOWN_DATES,
    ).map(({ title, date }) => ({ title, date }));
    expect(feed).toEqual(app);
  }
});

test('every season starts and ends at the same hour', () => {
  for (let hour = 0; hour < HOURS_CHECKED; hour++) {
    const now = new Date(Date.UTC(2026, 10, 28) + hour * HOUR_MS);
    expect(getFeedPetSeason(toLocal(now).day)).toBe(petSeason(now));
  }
});
