import type { Tables } from '@/shared/lib/database.types';

export const NOW = new Date('2026-12-24T18:30:00-03:00');
export const COUPLE_ID = 'couple-1';
export const MY_ID = 'user-ana';
export const PARTNER_ID = 'user-beto';

const CREATED_AT = '2026-12-01T12:00:00Z';

export type Row = Record<string, unknown>;

export type FakeDatabase = Record<string, Row[]>;

function profile(id: string, name: string, changes: Partial<Tables<'profiles'>> = {}) {
  return {
    id,
    display_name: name,
    avatar_path: null,
    color: null,
    mood_emoji: null,
    mood_text: null,
    notification_prefs: {},
    updated_at: CREATED_AT,
    ...changes,
  } satisfies Tables<'profiles'>;
}

export function eventRow(changes: Partial<Tables<'events'>> = {}): Tables<'events'> {
  return {
    id: 'event-dinner',
    couple_id: COUPLE_ID,
    created_at: CREATED_AT,
    created_by: MY_ID,
    updated_at: CREATED_AT,
    title: 'Cena de Navidad',
    details: 'Llevar el postre',
    starts_on: '2026-12-24',
    ends_on: null,
    start_time: '21:00:00',
    end_time: '23:30:00',
    owner_id: null,
    outing_streak: null,
    ...changes,
  };
}

export function importantDateRow(
  changes: Partial<Tables<'important_dates'>> = {},
): Tables<'important_dates'> {
  return {
    id: 'date-anniversary',
    couple_id: COUPLE_ID,
    created_at: CREATED_AT,
    title: 'Aniversario',
    date: '2025-02-14',
    repeats_yearly: true,
    ...changes,
  };
}

export function noteRow(changes: Partial<Tables<'notes'>> = {}): Tables<'notes'> {
  return {
    id: 'note-groceries',
    couple_id: COUPLE_ID,
    author_id: PARTNER_ID,
    title: 'Compras',
    content: 'Pan\nPalta',
    color: 'mint',
    pinned: true,
    position: 1,
    created_at: '2026-12-20T15:00:00Z',
    updated_at: '2026-12-21T15:00:00Z',
    ...changes,
  };
}

function replyRow(changes: Partial<Tables<'note_replies'>> = {}): Tables<'note_replies'> {
  return {
    id: 'reply-mine',
    note_id: 'note-groceries',
    couple_id: COUPLE_ID,
    author_id: MY_ID,
    content: 'Yo compro',
    created_at: '2026-12-21T16:00:00Z',
    updated_at: '2026-12-21T16:00:00Z',
    ...changes,
  };
}

type PhotoWithCollage = Tables<'photos'> & {
  collage: Pick<Tables<'collage_photos'>, 'id' | 'storage_path' | 'position'>[];
};

export function photoRow(changes: Partial<PhotoWithCollage> = {}): PhotoWithCollage {
  return {
    id: 'photo-beach',
    couple_id: COUPLE_ID,
    storage_path: 'couple-1/photo-beach.jpg',
    caption: 'En la playa',
    width: 1600,
    height: 1200,
    uploaded_by: PARTNER_ID,
    created_at: '2026-12-20T20:00:00Z',
    updated_at: '2026-12-20T20:00:00Z',
    collage: [],
    ...changes,
  };
}

export function collageRow(photoCount: number) {
  const extras = Array.from({ length: photoCount - 1 }, (_, index) => ({
    id: `photo-hill-${index + 2}`,
    storage_path: `couple-1/photo-hill-${index + 2}.jpg`,
    position: index + 1,
  }));
  return photoRow({
    id: 'photo-hill',
    storage_path: 'couple-1/photo-hill.jpg',
    caption: 'Salida al cerro',
    collage: extras.reverse(),
  });
}

function placeRow(changes: Partial<Tables<'places'>> = {}): Tables<'places'> {
  return {
    id: 'place-cafe',
    couple_id: COUPLE_ID,
    created_at: CREATED_AT,
    created_by: MY_ID,
    name: 'El café',
    note: 'Primera cita',
    latitude: -33.4,
    longitude: -70.6,
    visited_on: '2025-02-14',
    photo_id: null,
    ...changes,
  };
}

export function petRow(changes: Partial<Tables<'pets'>> = {}): Tables<'pets'> {
  return {
    couple_id: COUPLE_ID,
    name: 'Mili',
    fullness: 90,
    happiness: 85,
    xp: 450,
    streak: 6,
    best_streak: 12,
    last_care_on: '2026-12-24',
    last_action: 'feed',
    last_actor: PARTNER_ID,
    created_at: '2026-10-12T15:00:00Z',
    updated_at: '2026-12-24T19:30:00Z',
    ...changes,
  };
}

export function todoRow(changes: Partial<Tables<'todos'>> = {}): Tables<'todos'> {
  return {
    id: 'todo-bill',
    couple_id: COUPLE_ID,
    created_at: '2026-12-10T12:00:00Z',
    updated_at: '2026-12-10T12:00:00Z',
    created_by: MY_ID,
    content: 'Pagar la luz',
    owner_id: null,
    due_on: '2026-12-23',
    done: false,
    done_at: null,
    done_by: null,
    ...changes,
  };
}

const LONG_TODO =
  'Llamar al gásfiter para que revise el calefont antes de que lleguen las visitas de Año Nuevo';

export function createDatabase(): FakeDatabase {
  const ana = profile(MY_ID, 'Ana', { mood_emoji: '😊', mood_text: 'contenta' });
  const beto = profile(PARTNER_ID, 'Beto', { mood_emoji: '🥱', color: 'sage' });
  const members = [
    { user_id: MY_ID, joined_at: '2026-01-01T00:00:00Z', profile: ana },
    { user_id: PARTNER_ID, joined_at: '2026-01-02T00:00:00Z', profile: beto },
  ];

  return {
    storage_usage: [{ bytes: 123_456_789 }],
    profiles: [ana, beto],
    couple_members: members.map((member) => ({ ...member, couple_id: COUPLE_ID })),
    couples: [
      {
        id: COUPLE_ID,
        started_on: '2025-02-14',
        invite_code: 'ABC234',
        created_at: '2026-01-01T00:00:00Z',
        members,
      },
    ],
    events: [
      eventRow(),
      eventRow({
        id: 'event-trip',
        title: 'Viaje al sur',
        starts_on: '2026-12-28',
        ends_on: '2027-01-03',
        start_time: null,
        end_time: null,
        owner_id: PARTNER_ID,
      }),
      eventRow({
        id: 'event-outing',
        title: 'Salir por un helado',
        starts_on: '2026-12-26',
        start_time: null,
        end_time: null,
        outing_streak: 7,
      }),
    ],
    important_dates: [
      importantDateRow(),
      importantDateRow({ id: 'date-birthday', title: 'Cumpleaños de Beto', date: '1996-02-29' }),
      importantDateRow({
        id: 'date-moving',
        title: 'Mudanza',
        date: '2026-10-01',
        repeats_yearly: false,
      }),
    ],
    notes: [
      noteRow(),
      noteRow({
        id: 'note-love',
        author_id: MY_ID,
        title: '',
        content: 'Te quiero mucho',
        color: 'pink',
        pinned: false,
        position: 2,
        created_at: '2026-12-22T15:00:00Z',
        updated_at: '2026-12-22T15:00:00Z',
      }),
    ],
    note_replies: [
      replyRow(),
      replyRow({
        id: 'reply-partner',
        author_id: PARTNER_ID,
        content: 'Gracias',
        created_at: '2026-12-21T17:00:00Z',
        updated_at: '2026-12-21T18:00:00Z',
      }),
    ],
    photos: [
      photoRow(),
      photoRow({
        id: 'photo-plain',
        storage_path: 'couple-1/photo-plain.jpg',
        caption: null,
        width: 900,
        height: 1600,
        uploaded_by: MY_ID,
        created_at: '2026-11-18T20:00:00Z',
        updated_at: '2026-11-19T20:00:00Z',
      }),
    ],
    places: [
      placeRow(),
      placeRow({
        id: 'place-park',
        name: 'Parque Bicentenario',
        note: '',
        latitude: -33.39,
        longitude: -70.6,
        visited_on: null,
      }),
    ],
    pets: [petRow()],
    pet_outings: [
      {
        id: 'outing-icecream',
        couple_id: COUPLE_ID,
        idea_key: 'icecream',
        streak: 7,
        status: 'pending',
        reached_on: '2026-12-23',
        created_at: '2026-12-23T20:00:00Z',
        created_by: null,
        event_id: null,
        idea: { key: 'icecream', emoji: '🍦', title: 'Salir por un helado' },
      },
    ],
    nudges: [
      {
        id: 'nudge-hug',
        couple_id: COUPLE_ID,
        sender_id: PARTNER_ID,
        kind: 'hug',
        created_at: '2026-12-24T21:00:00Z',
      },
    ],
    reactions: [
      {
        id: 'reaction-partner',
        couple_id: COUPLE_ID,
        photo_id: 'photo-beach',
        note_id: null,
        user_id: PARTNER_ID,
        emoji: '😍',
        created_at: '2026-12-21T00:00:00Z',
      },
    ],
    todos: [
      todoRow(),
      todoRow({
        id: 'todo-gifts',
        content: 'Comprar regalos',
        owner_id: MY_ID,
        due_on: '2026-12-24',
      }),
      todoRow({ id: 'todo-long', content: LONG_TODO, owner_id: PARTNER_ID, due_on: null }),
      todoRow({
        id: 'todo-done',
        content: 'Regar las plantas',
        due_on: null,
        done: true,
        done_at: '2026-12-15T20:00:00Z',
        done_by: MY_ID,
      }),
    ],
  };
}
