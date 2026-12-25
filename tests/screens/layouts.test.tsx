import { act, screen } from '@testing-library/react-native';
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { AppState } from 'react-native';
import * as AndroidWidget from 'react-native-android-widget';

import AppLayout from '@/app/(app)/_layout';
import TabsLayout from '@/app/(app)/(tabs)/_layout';
import AuthLayout from '@/app/(auth)/_layout';
import OnboardingLayout from '@/app/(onboarding)/_layout';
import RootLayout from '@/app/_layout';
import { queryClient } from '@/shared/lib/query-client';

import {
  arrangeDatabase,
  emitAuthEvent,
  failNext,
  realtime,
  recordedCalls,
  signedOut,
} from '../support/fake-supabase';
import { press } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

jest.mock('react-native-android-widget', () => ({
  ...jest.requireActual('react-native-android-widget'),
  requestWidgetUpdate: jest.fn(async () => undefined),
}));

jest.mock('@expo-google-fonts/nunito', () => ({
  ...jest.requireActual('@expo-google-fonts/nunito'),
  useFonts: () => [true, null],
}));

const updateWidget = jest.mocked(AndroidWidget.requestWidgetUpdate);

function openScreens() {
  return screen.UNSAFE_getAllByType('RouterScreen' as never).map((item) => String(item.props.name));
}

describe('root', () => {
  let opened: jest.SpyInstance;

  beforeEach(() => {
    queryClient.setDefaultOptions({ queries: { retry: false } });
    opened = jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(null);
  });

  afterEach(() => {
    screen.unmount();
    queryClient.clear();
    opened.mockRestore();
  });

  async function openApp() {
    const view = await renderScreen(RootLayout);
    await settle();
    return view;
  }

  test('without a session only the access screens exist', async () => {
    signedOut();
    await openApp();
    expect(openScreens()).toEqual(['(auth)', 'auth/reset-password']);
  });

  test('without a partner only the linking screens exist', async () => {
    arrangeDatabase(({ couples }) => {
      const members = couples[0].members as unknown[];
      Object.assign(couples[0], { members: members.slice(0, 1) });
    });
    await openApp();
    expect(openScreens()).toEqual(['(onboarding)', 'auth/reset-password']);
  });

  test('with a complete couple the app opens', async () => {
    await openApp();
    expect(openScreens()).toEqual(['(app)', 'auth/reset-password']);
  });

  test('a couple that could not be loaded offers to retry or sign out', async () => {
    failNext('couples');
    const view = await openApp();
    expect(view.outline()).toMatchSnapshot();
    await press('Reintentar');
    await settle();
    expect(openScreens()).toEqual(['(app)', 'auth/reset-password']);
  });

  test('a recovery link hides the app until the password changes', async () => {
    opened.mockResolvedValue('pareja://auth/reset-password?code=abc');
    await openApp();
    expect(recordedCalls('auth')).toEqual([]);
    expect(openScreens()).toEqual(['(auth)', 'auth/reset-password']);
    expect(router.replace).toHaveBeenLastCalledWith('/auth/reset-password');
  });

  test('an expired recovery link still opens the new password screen', async () => {
    opened.mockResolvedValue('pareja://auth/reset-password?error=expired&code=abc');
    signedOut();
    await openApp();
    expect(router.replace).toHaveBeenLastCalledWith('/auth/reset-password');
  });

  test('signing out closes the app', async () => {
    await openApp();
    await act(async () => emitAuthEvent('SIGNED_OUT', null));
    await settle();
    expect(openScreens()).toEqual(['(auth)', 'auth/reset-password']);
  });
});

describe('app', () => {
  test('declares its screens and listens to every shared table', async () => {
    const view = await renderScreen(AppLayout);
    expect(view.outline()).toMatchSnapshot();
    expect(realtime.names().sort()).toMatchSnapshot();
  });

  test('registers the phone for notifications', async () => {
    const view = await renderScreen(AppLayout);
    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledTimes(1);
    expect(view.openingCalls('rpc.register_push_token')).toMatchSnapshot();
  });

  test('opens the screen of the notification that was tapped', async () => {
    jest.mocked(Notifications.getLastNotificationResponse).mockReturnValueOnce({
      notification: { request: { identifier: 'push-1', content: { data: { url: '/notes/n1' } } } },
    } as never);
    await renderScreen(AppLayout);
    expect(router.push).toHaveBeenLastCalledWith('/notes/n1');
    expect(Notifications.dismissNotificationAsync).toHaveBeenCalledWith('push-1');
  });

  test('refreshes the widgets when something they show changes', async () => {
    const view = await renderScreen(AppLayout);
    updateWidget.mockClear();
    arrangeDatabase(({ pets }) => {
      Object.assign(pets[0], { name: 'Canela' });
    });
    await view.client.invalidateQueries({ queryKey: ['pet'] });
    await settle();
    expect(updateWidget.mock.calls.map(([request]) => request.widgetName)).toMatchSnapshot();
  });

  test('refreshes the widgets when the app goes to the background', async () => {
    await renderScreen(AppLayout);
    updateWidget.mockClear();
    const listeners = jest.mocked(AppState.addEventListener).mock.calls;
    listeners.forEach(([, notify]) => notify('background'));
    await settle();
    expect(updateWidget).toHaveBeenCalledTimes(6);
  });

  test('shows the nudge that my partner sends and ignores mine', async () => {
    const view = await renderScreen(AppLayout);
    await act(async () =>
      realtime.emit('nudges', 'INSERT', { id: 'mine', kind: 'hug', sender_id: 'user-ana' }),
    );
    expect(view.queryByRole('alert')).toBeNull();
    await act(async () =>
      realtime.emit('nudges', 'INSERT', { id: 'theirs', kind: 'hug', sender_id: 'user-beto' }),
    );
    await settle();
    expect(view.getByText('Beto te envió')).toBeOnTheScreen();
  });
});

describe('groups', () => {
  test('tabs', async () => {
    const view = await renderScreen(TabsLayout);
    expect(view.outline()).toMatchSnapshot();
  });

  test('access', async () => {
    const view = await renderScreen(AuthLayout);
    expect(view.outline()).toMatchSnapshot();
  });

  test('linking', async () => {
    const view = await renderScreen(OnboardingLayout);
    expect(view.outline()).toMatchSnapshot();
  });
});
