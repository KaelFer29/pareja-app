import { NOTIFICATION_PREF_KEYS, parseNotificationPrefs } from './notification-prefs';

const EVERYTHING_ON = Object.fromEntries(NOTIFICATION_PREF_KEYS.map((key) => [key, true]));

test.each([[null], ['x'], [[false]], [{}], [{ photos: 'no', other: false }]])(
  '%j leaves everything on',
  (value) => {
    expect(parseNotificationPrefs(value)).toEqual(EVERYTHING_ON);
  },
);

test('respects what was turned off', () => {
  expect(parseNotificationPrefs({ photos: false })).toEqual({ ...EVERYTHING_ON, photos: false });
});
