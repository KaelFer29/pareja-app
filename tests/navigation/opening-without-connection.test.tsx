import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';
import { act, fireEvent, screen } from '@testing-library/react-native';
import * as SplashScreen from 'expo-splash-screen';
import { ActivityIndicator } from 'react-native';

import { NOW } from '../support/database';
import {
  emitAuthEvent,
  failNext,
  holdNext,
  recordedCalls,
  supabase,
} from '../support/fake-supabase';
import { startApp } from '../support/open-app';

jest.unmock('expo-router');
jest.mock('expo-splash-screen', () => ({
  hideAsync: jest.fn(),
  preventAutoHideAsync: jest.fn(),
}));

const PATIENCE_MS = 5_000;
const MOMENT_MS = 100;
const PROBLEM = 'No se pudo cargar tu información';
const HOME = 'Hola, Ana';
const ACCESS = 'Tu contraseña';

const getSession = jest.spyOn(supabase.auth, 'getSession');

async function passTime(ms: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

async function open() {
  startApp();
  await passTime(MOMENT_MS);
  await passTime(MOMENT_MS);
}

function sessionAnswer(error: Error) {
  getSession.mockResolvedValueOnce({ data: { session: null }, error } as never);
}

function isLoading() {
  return screen.UNSAFE_queryAllByType(ActivityIndicator).length > 0;
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

test('the couple that takes long shows a loading and then what to do', async () => {
  const release = holdNext('couples');
  await open();
  await passTime(PATIENCE_MS - 1_000);
  expect(isLoading()).toBe(true);
  expect(screen.queryByText(PROBLEM)).toBeNull();
  await passTime(1_000);
  expect(screen.getByText(PROBLEM)).toBeOnTheScreen();
  release();
  await passTime(MOMENT_MS);
  expect(screen.getByText(HOME)).toBeOnTheScreen();
});

test('retrying asks for the couple again and shows that it is loading', async () => {
  holdNext('couples');
  await open();
  await passTime(PATIENCE_MS);
  holdNext('couples');
  fireEvent.press(screen.getByText('Reintentar'));
  await passTime(MOMENT_MS);
  expect(recordedCalls('couples')).toHaveLength(2);
  expect(isLoading()).toBe(true);
  expect(screen.queryByText(PROBLEM)).toBeNull();
});

test('a couple that failed to load is asked again by itself, without blinking', async () => {
  failNext('couples');
  await open();
  expect(screen.getByText(PROBLEM)).toBeOnTheScreen();
  const release = holdNext('couples');
  await passTime(PATIENCE_MS + MOMENT_MS);
  expect(recordedCalls('couples')).toHaveLength(2);
  expect(screen.getByText(PROBLEM)).toBeOnTheScreen();
  expect(isLoading()).toBe(false);
  release();
  await passTime(MOMENT_MS);
  expect(screen.getByText(HOME)).toBeOnTheScreen();
});

test('when the couple does not load it is still possible to sign out', async () => {
  failNext('couples');
  await open();
  fireEvent.press(screen.getByText('Cerrar sesión'));
  await passTime(MOMENT_MS);
  expect(recordedCalls('auth.signOut')).toHaveLength(1);
});

test('a session that cannot be renewed yet replaces the splash with what to do', async () => {
  getSession.mockReturnValueOnce(new Promise(() => undefined));
  await open();
  await passTime(PATIENCE_MS - 1_000);
  expect(SplashScreen.hideAsync).not.toHaveBeenCalled();
  await passTime(1_000);
  expect(SplashScreen.hideAsync).toHaveBeenCalled();
  expect(screen.getByText(PROBLEM)).toBeOnTheScreen();
  expect(screen.queryByPlaceholderText(ACCESS)).toBeNull();
});

test('failing to connect is not a sign out: the app opens when the session is renewed', async () => {
  sessionAnswer(new AuthRetryableFetchError('Network request failed', 0));
  await open();
  await passTime(PATIENCE_MS);
  expect(screen.queryByPlaceholderText(ACCESS)).toBeNull();
  expect(screen.getByText(PROBLEM)).toBeOnTheScreen();
  act(() => emitAuthEvent('TOKEN_REFRESHED'));
  await passTime(MOMENT_MS);
  expect(screen.getByText(HOME)).toBeOnTheScreen();
});

test('a session revoked while waiting for the connection asks to sign in', async () => {
  sessionAnswer(new AuthRetryableFetchError('Network request failed', 0));
  await open();
  await passTime(PATIENCE_MS);
  act(() => emitAuthEvent('SIGNED_OUT', null));
  await passTime(MOMENT_MS);
  expect(screen.getByPlaceholderText(ACCESS)).toBeOnTheScreen();
});

test('a session that is no longer valid does ask to sign in', async () => {
  sessionAnswer(new AuthApiError('Invalid Refresh Token', 400, 'refresh_token_not_found'));
  await open();
  expect(screen.getByPlaceholderText(ACCESS)).toBeOnTheScreen();
});
