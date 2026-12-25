import type { AuthChangeEvent, Session } from '@supabase/supabase-js';

import { FakeQuery } from './fake-query';
import { FakeRealtime } from './fake-realtime';
import { createDatabase, MY_ID, NOW, type FakeDatabase, type Row } from './database';

type Failure = { target: string; error: Error };
type Hold = { target: string; released: Promise<void> };
type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;

let database = createDatabase();
let calls: string[] = [];
let failures: Failure[] = [];
let held: Hold[] = [];
let session: Session | null = null;
let authListeners: AuthListener[] = [];

export const realtime = new FakeRealtime();

function createSession(): Session {
  return {
    access_token: 'access',
    refresh_token: 'refresh',
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: MY_ID,
      email: 'ana@example.com',
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: NOW.toISOString(),
    },
  };
}

export function resetFakeSupabase() {
  database = createDatabase();
  calls = [];
  failures = [];
  held = [];
  session = createSession();
  authListeners = [];
  realtime.reset();
}

export function arrangeDatabase(change: (database: FakeDatabase) => void) {
  change(database);
}

export function signedOut() {
  session = null;
}

export function failNext(target: string, error: Error = new Error('network down')) {
  failures.push({ target, error });
}

export function holdNext(target: string) {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  held.push({ target, released });
  return () => release();
}

export function recordedCalls(target = '') {
  return calls.filter((call) => call.startsWith(target));
}

export function clearRecordedCalls() {
  calls = [];
}

export function emitAuthEvent(event: AuthChangeEvent, nextSession: Session | null = session) {
  authListeners.forEach((listener) => listener(event, nextSession));
}

function takeFirst<Item>(items: Item[], matches: (item: Item) => boolean) {
  const index = items.findIndex(matches);
  return index < 0 ? undefined : items.splice(index, 1)[0];
}

async function respond<Answer>(
  call: string,
  succeed: () => Answer,
  fail: (error: Error) => Answer,
): Promise<Answer> {
  calls.push(call);
  const hold = takeFirst(held, ({ target }) => call.startsWith(target));
  if (hold) await hold.released;
  const failure = takeFirst(failures, ({ target }) => call.startsWith(target));
  return failure ? fail(failure.error) : succeed();
}

function describe(name: string, argument?: unknown) {
  return `${name}(${argument === undefined ? '' : JSON.stringify(argument)})`;
}

type Answer<Data> = { data: Data; error: Error | null };

function answer<Data>(call: string, data: Data, emptyData: Data) {
  return respond<Answer<Data>>(
    call,
    () => ({ data, error: null }),
    (error) => ({ data: emptyData, error }),
  );
}

export const PATH_WITHOUT_URL = 'couple-1/without-url.jpg';

function signedUrl(path: string) {
  return path === PATH_WITHOUT_URL ? '' : `https://example.supabase.co/${path}`;
}

const RPC_RESULTS: Record<string, (args: Row) => unknown> = {
  storage_usage: () => database.storage_usage[0].bytes,
  adopt_pet: (args) => ({ ...database.pets[0], name: args.pet_name, xp: 0, streak: 0 }),
  care_for_pet: (args) => ({ ...database.pets[0], last_action: args.action, last_actor: MY_ID }),
  schedule_outing: () => database.events[0],
  create_couple: () => database.couples[0],
  join_couple: () => database.couples[0],
};

const authUser = () => ({ session, user: session?.user ?? null });

export const supabase = {
  from: (table: string) => new FakeQuery(table, database, respond),
  rpc: (name: string, args: Row = {}) =>
    answer(`rpc.${describe(name, args)}`, RPC_RESULTS[name]?.(args) ?? null, null),
  channel: (name: string) => realtime.channel(name),
  removeChannel: (channel: unknown) => realtime.remove(channel),
  auth: {
    getSession: async () => ({ data: { session }, error: null }),
    onAuthStateChange: (listener: AuthListener) => {
      authListeners.push(listener);
      const unsubscribe = () => {
        authListeners = authListeners.filter((item) => item !== listener);
      };
      return { data: { subscription: { unsubscribe } } };
    },
    signInWithPassword: (input: Row) =>
      answer(`auth.${describe('signIn', input)}`, authUser(), authUser()),
    signUp: (input: Row) => answer(`auth.${describe('signUp', input)}`, authUser(), authUser()),
    resetPasswordForEmail: (email: string, options: Row) =>
      answer(`auth.${describe('resetPassword', [email, options])}`, {}, {}),
    updateUser: (changes: Row, options?: Row) =>
      answer(`auth.${describe('updateUser', [changes, options])}`, authUser(), authUser()),
    signOut: () => answer(`auth.${describe('signOut')}`, {}, {}),
    verifyOtp: (input: Row) =>
      answer(`auth.${describe('verifyOtp', input)}`, authUser(), authUser()),
    exchangeCodeForSession: (code: string) =>
      answer(`auth.${describe('exchangeCode', code)}`, authUser(), authUser()),
    setSession: (tokens: Row) =>
      answer(`auth.${describe('setSession', tokens)}`, authUser(), authUser()),
  },
  storage: {
    from: (bucket: string) => ({
      createSignedUrls: (paths: string[]) =>
        answer(
          `storage.${bucket}.${describe('createSignedUrls', paths)}`,
          paths.map((path) => ({ path, signedUrl: signedUrl(path) })),
          [],
        ),
      upload: (path: string) => answer(`storage.${bucket}.${describe('upload', path)}`, {}, {}),
      remove: (paths: string[]) => answer(`storage.${bucket}.${describe('remove', paths)}`, [], []),
    }),
  },
};
