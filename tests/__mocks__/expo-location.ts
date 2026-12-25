const POSITION = { coords: { latitude: -33.45, longitude: -70.66 } };

export const Accuracy = { Balanced: 3 };

export const requestForegroundPermissionsAsync = jest.fn(async () => ({ granted: true }));
export const getForegroundPermissionsAsync = jest.fn(async () => ({ granted: true }));
export const getCurrentPositionAsync = jest.fn(async () => POSITION);
export const getLastKnownPositionAsync = jest.fn(async () => POSITION);
export const reverseGeocodeAsync = jest.fn(async () => [{ name: 'Plaza de Armas' }]);
