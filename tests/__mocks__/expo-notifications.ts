export const AndroidImportance = { HIGH: 6 };

export const getPermissionsAsync = jest.fn(async () => ({ granted: true }));
export const requestPermissionsAsync = jest.fn(async () => ({ granted: true }));
export const getPresentedNotificationsAsync = jest.fn(async (): Promise<unknown[]> => []);
export const dismissNotificationAsync = jest.fn(async () => undefined);
export const getLastNotificationResponse = jest.fn(() => null);
export const clearLastNotificationResponse = jest.fn();
export const addNotificationResponseReceivedListener = jest.fn(() => ({ remove: jest.fn() }));
export const setNotificationHandler = jest.fn();
export const setNotificationChannelAsync = jest.fn(async () => null);
export const getExpoPushTokenAsync = jest.fn(async () => ({ data: 'ExponentPushToken[test]' }));
