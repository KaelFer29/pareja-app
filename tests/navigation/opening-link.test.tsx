import { act, screen } from '@testing-library/react-native';
import * as ExpoLinking from 'expo-linking';
import { router } from 'expo-router';
import { AppState } from 'react-native';

import '@/shared/lib/opening-link';

import { recordedCalls } from '../support/fake-supabase';
import { press } from '../support/interactions';
import { currentPath, openApp } from '../support/open-app';
import { settle } from '../support/render-screen';

jest.unmock('expo-router');

const DATE_LINK = 'pareja://dates/date-anniversary';
const RECOVERY_LINK = 'pareja://auth/reset-password?code=abc';

const phoneListeners = jest
  .mocked(AppState.addEventListener)
  .mock.calls.map(([, notify]) => notify);

async function goBack() {
  act(() => router.back());
  await settle();
}

test('opening from the icon shows Inicio', async () => {
  await openApp();
  expect(currentPath()).toBe('/');
  expect(screen.getByText('Hola, Ana')).toBeOnTheScreen();
});

test('a link opens its screen when the app was closed', async () => {
  await openApp({ firstOpenedWith: DATE_LINK });
  expect(currentPath()).toBe('/dates/date-anniversary');
  expect(screen.getByDisplayValue('Aniversario')).toBeOnTheScreen();
});

test.each([
  { was: 'the icon', firstOpenedWith: undefined },
  { was: 'an older link', firstOpenedWith: 'pareja://todos' },
])('a link opens its screen when Android restores an app opened with $was', async (first) => {
  await openApp({ ...first, arrivedWhileRestoring: DATE_LINK });
  expect(currentPath()).toBe('/dates/date-anniversary');
});

test('going back from a link shows Inicio', async () => {
  await openApp({ firstOpenedWith: DATE_LINK });
  expect(router.canGoBack()).toBe(true);
  await goBack();
  expect(currentPath()).toBe('/');
});

test('saving on a screen opened with a link returns to Inicio', async () => {
  await openApp({ firstOpenedWith: DATE_LINK });
  await press('Guardar');
  expect(recordedCalls('important_dates.update')).toHaveLength(1);
  expect(currentPath()).toBe('/');
});

test('a recovery link that arrives while Android restores the app is used', async () => {
  await openApp({ arrivedWhileRestoring: RECOVERY_LINK });
  expect(recordedCalls('auth.exchangeCode')).toHaveLength(1);
  expect(currentPath()).toBe('/auth/reset-password');
});

test('leaving the app forgets the link, so the icon opens Inicio next time', () => {
  const forget = jest.spyOn(ExpoLinking, 'clearInitialURL');
  phoneListeners.forEach((notify) => notify('inactive'));
  expect(forget).not.toHaveBeenCalled();
  phoneListeners.forEach((notify) => notify('background'));
  expect(forget).toHaveBeenCalledTimes(1);
});
