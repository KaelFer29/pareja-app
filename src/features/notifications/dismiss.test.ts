import * as Notifications from 'expo-notifications';

import { dismissNotificationsForPath } from './dismiss';

function showing(...urls: (string | undefined)[]) {
  const presented = urls.map((url) => ({
    request: { identifier: `push:${url}`, content: { data: url === undefined ? {} : { url } } },
  }));
  jest
    .mocked(Notifications.getPresentedNotificationsAsync)
    .mockResolvedValueOnce(presented as never);
}

function dismissed() {
  return jest.mocked(Notifications.dismissNotificationAsync).mock.calls.map(([id]) => id);
}

test('opening a screen clears only its own notifications', async () => {
  showing('/notes/1', '/notes/1?from=push', '/notes/12', '/notes', undefined);
  await dismissNotificationsForPath('/notes/1');
  expect(dismissed()).toEqual(['push:/notes/1', 'push:/notes/1?from=push']);
});

test('the home clears only what points to the home', async () => {
  showing('/', '', '/notes/1');
  await dismissNotificationsForPath('/');
  expect(dismissed()).toEqual(['push:/']);
});

test('a failure of the phone is not a failure of the screen', async () => {
  jest
    .mocked(Notifications.getPresentedNotificationsAsync)
    .mockRejectedValueOnce(new Error('not available'));
  await expect(dismissNotificationsForPath('/')).resolves.toBeUndefined();
});
