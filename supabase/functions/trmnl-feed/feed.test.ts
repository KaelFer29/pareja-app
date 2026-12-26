import { assertEquals } from 'jsr:@std/assert@1';

import { ART_FILES, buildFeed, type FeedInput } from './feed.ts';
import type { EventRow } from './dates.ts';
import type { PetRow } from './pet.ts';

const ART_BASE = 'https://example.supabase.co/functions/v1/trmnl-feed/art';
const KAEL = 'user-kael';
const ANA = 'user-ana';

function petRow(overrides: Partial<PetRow> = {}): PetRow {
  return {
    name: 'Mili',
    fullness: 90,
    happiness: 82,
    xp: 850,
    streak: 12,
    last_care_on: '2026-12-14',
    created_at: '2025-06-10T15:00:00Z',
    updated_at: '2026-12-14T16:42:00Z',
    last_actor: ANA,
    last_action: 'feed',
    ...overrides,
  };
}

function input(overrides: Partial<FeedInput> = {}): FeedInput {
  return {
    now: new Date('2026-12-14T18:42:00Z'),
    artBaseUrl: ART_BASE,
    startedOn: '2023-02-14',
    members: [
      { userId: KAEL, name: 'Kael' },
      { userId: ANA, name: 'Ana' },
    ],
    pet: petRow(),
    dates: [],
    events: [],
    ...overrides,
  };
}

Deno.test('generated_at uses the Santiago offset', () => {
  assertEquals(buildFeed(input()).generated_at, '2026-12-14T15:42:00-03:00');
});

Deno.test('couple counts days together and joins both names', () => {
  assertEquals(buildFeed(input()).couple, {
    names: 'Kael y Ana',
    started_on: '2023-02-14',
    days_together: 1399,
  });
});

Deno.test('the day changes at Santiago midnight, not at UTC midnight', () => {
  const feed = buildFeed(input({ now: new Date('2026-12-15T02:30:00Z') }));
  assertEquals(feed.couple.days_together, 1399);
  assertEquals(feed.pet?.cared_today, true);
  assertEquals(feed.pet?.mood, 'sleepy');
  assertEquals(feed.pet?.mood_label, 'Durmiendo');
});

Deno.test('pet stats decay from updated_at like the app', () => {
  const pet = buildFeed(input()).pet;
  assertEquals(pet?.fullness, 82);
  assertEquals(pet?.happiness, 76);
  assertEquals(pet?.level, 9);
  assertEquals(pet?.stage, 'adult');
  assertEquals(pet?.stage_label, 'Perrita adulta');
  assertEquals(pet?.mood, 'happy');
  assertEquals(pet?.mood_label, 'Feliz');
  assertEquals(pet?.streak, 12);
  assertEquals(pet?.cared_today, true);
});

Deno.test('a streak without care yesterday or today shows zero', () => {
  const pet = buildFeed(input({ pet: petRow({ last_care_on: '2026-12-12' }) })).pet;
  assertEquals(pet?.streak, 0);
  assertEquals(pet?.cared_today, false);
});

Deno.test('the image follows the season of the Santiago day', () => {
  for (const [day, art] of [
    ['2026-11-30', 'adult-happy'],
    ['2026-12-01', 'christmas-adult-happy'],
    ['2026-12-24', 'christmas-adult-happy'],
    ['2026-12-25', 'new-year-adult-happy'],
    ['2026-12-31', 'new-year-adult-happy'],
    ['2027-01-01', 'adult-happy'],
  ]) {
    const feed = buildFeed(
      input({
        now: new Date(`${day}T18:42:00Z`),
        pet: petRow({ last_care_on: day, updated_at: `${day}T16:42:00Z` }),
      }),
    );
    assertEquals(feed.pet?.image_url, `${ART_BASE}/${art}.png`);
  }
});

Deno.test('last care names who cared, what they did and when in Santiago time', () => {
  assertEquals(buildFeed(input()).pet?.last_care, {
    actor: 'Ana',
    action: 'feed',
    at: '2026-12-14T13:42:00-03:00',
    days_ago: 0,
  });
});

Deno.test('last care from yesterday reports one day ago', () => {
  const pet = buildFeed(input({ pet: petRow({ updated_at: '2026-12-14T01:05:00Z' }) })).pet;
  assertEquals(pet?.last_care?.at, '2026-12-13T22:05:00-03:00');
  assertEquals(pet?.last_care?.days_ago, 1);
});

Deno.test('last care falls back to Alguien for an unknown actor', () => {
  const pet = buildFeed(input({ pet: petRow({ last_actor: 'user-gone' }) })).pet;
  assertEquals(pet?.last_care?.actor, 'Alguien');
});

Deno.test('last care is null without an actor or with an unknown action', () => {
  assertEquals(buildFeed(input({ pet: petRow({ last_actor: null }) })).pet?.last_care, null);
  assertEquals(buildFeed(input({ pet: petRow({ last_action: 'rename' }) })).pet?.last_care, null);
});

Deno.test('next dates keep the three closest upcoming ones', () => {
  const feed = buildFeed(
    input({
      dates: [
        { title: 'Aniversario', date: '2023-02-14', repeats_yearly: true },
        { title: 'Navidad', date: '2020-12-25', repeats_yearly: true },
        { title: 'Viaje pasado', date: '2026-12-01', repeats_yearly: false },
        { title: 'Cumpleaños de Ana', date: '1999-12-22', repeats_yearly: true },
        { title: 'Concierto', date: '2027-03-10', repeats_yearly: false },
        { title: 'Hoy', date: '2026-12-14', repeats_yearly: false },
      ],
    }),
  );
  assertEquals(feed.next_dates, [
    { title: 'Hoy', date: '2026-12-14', days_left: 0 },
    { title: 'Cumpleaños de Ana', date: '2026-12-22', days_left: 8 },
    { title: 'Navidad', date: '2026-12-25', days_left: 11 },
  ]);
});

Deno.test('a yearly date on February 29 falls on February 28 in other years', () => {
  const feed = buildFeed(
    input({
      now: new Date('2027-02-01T15:00:00Z'),
      dates: [{ title: 'Bisiesto', date: '2024-02-29', repeats_yearly: true }],
    }),
  );
  assertEquals(feed.next_dates, [{ title: 'Bisiesto', date: '2027-02-28', days_left: 27 }]);
});

function plan(title: string, startsOn: string, overrides: Partial<EventRow> = {}): EventRow {
  return {
    title,
    starts_on: startsOn,
    ends_on: null,
    start_time: null,
    end_time: null,
    ...overrides,
  };
}

Deno.test('next dates show the closest calendar plans before later important dates', () => {
  const feed = buildFeed(
    input({
      events: [
        plan('4 meses con mi papota', '2026-12-14'),
        plan('Salir por un helado', '2026-12-14'),
        plan('Licenciatura Elii', '2026-12-16'),
        plan('Ir al cine', '2026-12-17'),
      ],
      dates: [
        { title: 'Navidad', date: '2020-12-25', repeats_yearly: true },
        { title: 'Cumple Elii', date: '2000-02-13', repeats_yearly: true },
      ],
    }),
  );
  assertEquals(feed.next_dates, [
    { title: '4 meses con mi papota', date: '2026-12-14', days_left: 0 },
    { title: 'Salir por un helado', date: '2026-12-14', days_left: 0 },
    { title: 'Licenciatura Elii', date: '2026-12-16', days_left: 2 },
  ]);
});

Deno.test('on the same day an important date goes first and plans follow their start time', () => {
  const feed = buildFeed(
    input({
      events: [
        plan('Cena', '2026-12-15', { start_time: '20:00:00' }),
        plan('Desayuno', '2026-12-15', { start_time: '09:00:00' }),
      ],
      dates: [{ title: 'Cumple', date: '1999-12-15', repeats_yearly: true }],
    }),
  );
  assertEquals(
    feed.next_dates.map((item) => item.title),
    ['Cumple', 'Desayuno', 'Cena'],
  );
});

Deno.test('a plan that started before today and is still going shows today', () => {
  const feed = buildFeed(
    input({ events: [plan('Vacaciones', '2026-12-12', { ends_on: '2026-12-16' })] }),
  );
  assertEquals(feed.next_dates, [{ title: 'Vacaciones', date: '2026-12-14', days_left: 0 }]);
});

Deno.test('a plan of today leaves when its time passes in Santiago', () => {
  const events = [
    plan('Almuerzo', '2026-12-14', { start_time: '13:00:00', end_time: '15:42:00' }),
    plan('Paseo', '2026-12-14', { start_time: '15:00:00' }),
    plan('Once', '2026-12-14', { start_time: '15:00:00', end_time: '15:43:00' }),
    plan('Feriado', '2026-12-14'),
  ];
  assertEquals(
    buildFeed(input({ events })).next_dates.map((item) => item.title),
    ['Feriado', 'Once'],
  );
});

Deno.test('plans and dates that ended or come after 60 days are left out', () => {
  const feed = buildFeed(
    input({
      events: [
        plan('Ya pasó', '2026-12-08', { ends_on: '2026-12-10' }),
        plan('Muy lejos', '2027-02-20'),
      ],
      dates: [{ title: 'Cumple Elii', date: '2000-02-13', repeats_yearly: true }],
    }),
  );
  assertEquals(feed.next_dates, []);
});

Deno.test('missing data comes back as null or empty', () => {
  const feed = buildFeed(input({ startedOn: null, members: [], pet: null, dates: [] }));
  assertEquals(feed.couple, { names: null, started_on: null, days_together: null });
  assertEquals(feed.pet, null);
  assertEquals(feed.next_dates, []);
});

Deno.test('art files cover every stage and mood in every season', () => {
  assertEquals(ART_FILES.size, 45);
  assertEquals(ART_FILES.has('christmas-baby-sleepy.png'), true);
  assertEquals(ART_FILES.has('new-year-adult-calm.png'), true);
  assertEquals(ART_FILES.has('puppy-calm.png'), true);
});

Deno.test('the pet birthday repeats every year on its Santiago adoption day', () => {
  const feed = buildFeed(input({ pet: petRow({ created_at: '2025-12-20T02:30:00Z' }) }));
  assertEquals(feed.next_dates, [
    { title: 'Cumpleaños de Mili', date: '2026-12-19', days_left: 5 },
  ]);
});

Deno.test('without a pet there is no birthday', () => {
  assertEquals(buildFeed(input({ pet: null })).next_dates, []);
});
