import type { Place } from './types';
import { distanceInMeters, findSavedPlace } from './nearby';

const HOME = { latitude: -33.45, longitude: -70.66 };
const METER = 1 / 111_195;

function placeAt(id: string, meters: number) {
  return { id, latitude: HOME.latitude + meters * METER, longitude: HOME.longitude } as Place;
}

test('measures the distance over the ground', () => {
  expect(distanceInMeters(HOME, HOME)).toBe(0);
  expect(distanceInMeters(HOME, placeAt('x', 1000))).toBeCloseTo(1000, 0);
  expect(distanceInMeters(HOME, { latitude: -41.47, longitude: -72.94 })).toBeCloseTo(914_300, -3);
});

test('a saved place is the closest one within 75 meters', () => {
  const places = [placeAt('far', 74), placeAt('near', 10), placeAt('too-far', 76)];
  expect(findSavedPlace(places, HOME)?.id).toBe('near');
  expect(findSavedPlace([placeAt('too-far', 76)], HOME)).toBeNull();
  expect(findSavedPlace([], HOME)).toBeNull();
});
