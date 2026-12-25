import AsyncStorage from '@react-native-async-storage/async-storage';

import { NOW } from '../support/database';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

type Client = typeof import('@/shared/lib/supabase');
type PatientFetch = typeof import('@/shared/lib/patient-fetch');

const STORED_SESSION = 'sb-example-auth-token';
const MINUTE_MS = 60_000;
const NOW_SECONDS = NOW.getTime() / 1000;
const network = jest.fn();
const realFetch = globalThis.fetch;

function session(expiresAt: number) {
  return {
    access_token: 'access',
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: expiresAt,
    user: { id: 'user-ana' },
  };
}

function disconnect() {
  network.mockRejectedValue(new TypeError('Network request failed'));
}

function connect() {
  const renewed = JSON.stringify(session(NOW_SECONDS + 7200));
  network.mockImplementation(async () => new Response(renewed, { status: 200 }));
}

async function openWithExpiredSession({ isOpening }: { isOpening: boolean }) {
  await AsyncStorage.setItem(STORED_SESSION, JSON.stringify(session(NOW_SECONDS - 3600)));
  let answer: string | null = null;
  jest.isolateModules(() => {
    jest.requireActual<PatientFetch>('@/shared/lib/patient-fetch').waitForConnection(isOpening);
    const { supabase } = jest.requireActual<Client>('@/shared/lib/supabase');
    supabase.auth.getSession().then(({ data, error }) => {
      answer = data.session?.user.id ?? error?.name ?? 'without session';
    });
  });
  return () => answer;
}

let consoleError: jest.SpyInstance;

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  globalThis.fetch = network;
  network.mockReset();
});

afterEach(async () => {
  jest.clearAllTimers();
  consoleError.mockRestore();
  globalThis.fetch = realFetch;
  await AsyncStorage.clear();
});

test('while the app opens it waits for the connection, and then renews the session', async () => {
  disconnect();
  const answer = await openWithExpiredSession({ isOpening: true });
  await jest.advanceTimersByTimeAsync(5 * MINUTE_MS);
  expect(answer()).toBeNull();
  connect();
  await jest.advanceTimersByTimeAsync(3_000);
  expect(answer()).toBe('user-ana');
});

test('once the app is open, a renewal without connection fails', async () => {
  disconnect();
  const answer = await openWithExpiredSession({ isOpening: false });
  await jest.advanceTimersByTimeAsync(MINUTE_MS);
  expect(answer()).toBe('AuthRetryableFetchError');
});

test('it never holds other requests', async () => {
  disconnect();
  const { patientFetch, waitForConnection } = jest.requireActual<PatientFetch>(
    '@/shared/lib/patient-fetch',
  );
  waitForConnection(true);
  await expect(patientFetch('https://example.supabase.co/rest/v1/notes')).rejects.toThrow(
    'Network request failed',
  );
  waitForConnection(false);
  expect(network).toHaveBeenCalledTimes(1);
});
