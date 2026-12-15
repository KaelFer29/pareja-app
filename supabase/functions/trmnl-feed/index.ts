import { createClient } from 'npm:@supabase/supabase-js@2';

import { addDays, toLocal } from './clock.ts';
import { AGENDA_DAYS, type EventRow, type ImportantDateRow } from './dates.ts';
import { buildFeed, type Member } from './feed.ts';
import { createHandler } from './handler.ts';
import type { PetRow } from './pet.ts';

const FUNCTION_PATH = '/functions/v1/trmnl-feed';

type MemberRow = {
  user_id: string;
  profile: { display_name: string } | null;
};

type CoupleRow = {
  started_on: string | null;
  members: MemberRow[];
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

async function loadFeed(coupleId: string) {
  const supabaseUrl = requireEnv('SUPABASE_URL');
  const supabase = createClient(supabaseUrl, secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const now = new Date();
  const today = toLocal(now).day;

  const [couple, pet, dates, events] = await Promise.all([
    supabase
      .from('couples')
      .select('started_on, members:couple_members(user_id, profile:profiles(display_name))')
      .eq('id', coupleId)
      .order('joined_at', { referencedTable: 'couple_members' })
      .single<CoupleRow>(),
    supabase
      .from('pets')
      .select(
        'name, fullness, happiness, xp, streak, last_care_on, updated_at, last_actor, last_action',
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
      .select('title, starts_on, ends_on, start_time')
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

  const members: Member[] = couple.data.members.map((member) => ({
    userId: member.user_id,
    name: member.profile?.display_name.trim() ?? '',
  }));

  return buildFeed({
    now,
    artBaseUrl: `${supabaseUrl}${FUNCTION_PATH}/art`,
    startedOn: couple.data.started_on,
    members,
    pet: pet.data,
    dates: dates.data ?? [],
    events: events.data ?? [],
  });
}

Deno.serve(
  createHandler({
    token: Deno.env.get('TRMNL_TOKEN'),
    coupleId: Deno.env.get('TRMNL_COUPLE_ID'),
    loadFeed,
    readArt: (name) => Deno.readFile(new URL(`./art/${name}`, import.meta.url)),
  }),
);
