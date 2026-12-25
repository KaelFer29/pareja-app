import { createClient } from 'npm:@supabase/supabase-js@2';

import { addDays, toLocal } from './clock.ts';
import { AGENDA_DAYS, type EventRow, type ImportantDateRow } from './dates.ts';
import { buildFeed, type Member } from './feed.ts';
import { createHandler } from './handler.ts';
import {
  buildNotesPhotos,
  PHOTO_LIMIT,
  type NoteRow,
  type PhotoInput,
  type ReplyRow,
} from './notes-photos.ts';
import type { PetRow } from './pet.ts';

const FUNCTION_PATH = '/functions/v1/trmnl-feed';
const PHOTO_BUCKET = 'photos';
const PHOTO_URL_SECONDS = 2 * 60 * 60;
const COUPLE_COLUMNS =
  'started_on, members:couple_members(user_id, profile:profiles(display_name))';

type MemberRow = {
  user_id: string;
  profile: { display_name: string } | null;
};

type CoupleRow = {
  started_on: string | null;
  members: MemberRow[];
};

type PhotoRow = {
  storage_path: string;
  caption: string | null;
  created_at: string;
};

function requireEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

function defaultSecretKey(raw: string | undefined) {
  if (!raw) return null;
  const keys: unknown = JSON.parse(raw);
  if (typeof keys !== 'object' || keys === null || !('default' in keys)) return null;
  return typeof keys.default === 'string' && keys.default ? keys.default : null;
}

function secretKey() {
  return (
    defaultSecretKey(Deno.env.get('SUPABASE_SECRET_KEYS')) ??
    requireEnv('SUPABASE_SERVICE_ROLE_KEY')
  );
}

function connect() {
  return createClient(requireEnv('SUPABASE_URL'), secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

type Connection = ReturnType<typeof connect>;

function findCouple(supabase: Connection, coupleId: string) {
  return supabase
    .from('couples')
    .select(COUPLE_COLUMNS)
    .eq('id', coupleId)
    .order('joined_at', { referencedTable: 'couple_members' })
    .single<CoupleRow>();
}

function membersOf(couple: CoupleRow): Member[] {
  return couple.members.map((member) => ({
    userId: member.user_id,
    name: member.profile?.display_name.trim() ?? '',
  }));
}

async function loadFeed(coupleId: string) {
  const supabase = connect();

  const now = new Date();
  const today = toLocal(now).day;

  const [couple, pet, dates, events] = await Promise.all([
    findCouple(supabase, coupleId),
    supabase
      .from('pets')
      .select(
        'name, fullness, happiness, xp, streak, last_care_on, created_at, updated_at, last_actor, last_action',
      )
      .eq('couple_id', coupleId)
      .maybeSingle<PetRow>(),
    supabase
      .from('important_dates')
      .select('title, date, repeats_yearly')
      .eq('couple_id', coupleId)
      .overrideTypes<ImportantDateRow[], { merge: false }>(),
    supabase
      .from('events')
      .select('title, starts_on, ends_on, start_time, end_time')
      .eq('couple_id', coupleId)
      .or(`ends_on.gte.${today},starts_on.gte.${today}`)
      .lte('starts_on', addDays(today, AGENDA_DAYS))
      .order('starts_on')
      .order('created_at')
      .overrideTypes<EventRow[], { merge: false }>(),
  ]);
  if (couple.error) throw couple.error;
  if (pet.error) throw pet.error;
  if (dates.error) throw dates.error;
  if (events.error) throw events.error;

  return buildFeed({
    now,
    artBaseUrl: `${requireEnv('SUPABASE_URL')}${FUNCTION_PATH}/art`,
    startedOn: couple.data.started_on,
    members: membersOf(couple.data),
    pet: pet.data,
    dates: dates.data ?? [],
    events: events.data ?? [],
  });
}

async function findLastReply(supabase: Connection, noteId: string) {
  const { data, count, error } = await supabase
    .from('note_replies')
    .select('content, author_id, created_at', { count: 'exact' })
    .eq('note_id', noteId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(1)
    .overrideTypes<ReplyRow[], { merge: false }>();
  if (error) throw error;
  return { lastReply: data[0] ?? null, replyCount: count ?? 0 };
}

async function signPhotos(supabase: Connection, photos: PhotoRow[]): Promise<PhotoInput[]> {
  if (photos.length === 0) return [];
  const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(
    photos.map((photo) => photo.storage_path),
    PHOTO_URL_SECONDS,
  );
  if (error) throw error;
  return photos.flatMap(({ caption, created_at }, index) => {
    const url = data[index]?.signedUrl;
    return url ? [{ url, caption, created_at }] : [];
  });
}

async function loadNotesPhotos(coupleId: string) {
  const supabase = connect();
  const [couple, note, photos] = await Promise.all([
    findCouple(supabase, coupleId),
    supabase
      .from('notes')
      .select('id, title, content, author_id, created_at')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle<NoteRow & { id: string }>(),
    supabase
      .from('photos')
      .select('storage_path, caption, created_at')
      .eq('couple_id', coupleId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(PHOTO_LIMIT)
      .overrideTypes<PhotoRow[], { merge: false }>(),
  ]);
  if (couple.error) throw couple.error;
  if (note.error) throw note.error;
  if (photos.error) throw photos.error;

  const [replies, signedPhotos] = await Promise.all([
    note.data ? findLastReply(supabase, note.data.id) : { lastReply: null, replyCount: 0 },
    signPhotos(supabase, photos.data),
  ]);

  return buildNotesPhotos({
    now: new Date(),
    members: membersOf(couple.data),
    note: note.data,
    ...replies,
    photos: signedPhotos,
  });
}

Deno.serve(
  createHandler({
    token: Deno.env.get('TRMNL_TOKEN'),
    coupleId: Deno.env.get('TRMNL_COUPLE_ID'),
    loadFeed,
    loadNotesPhotos,
    readArt: (name) => Deno.readFile(new URL(`./art/${name}`, import.meta.url)),
  }),
);
