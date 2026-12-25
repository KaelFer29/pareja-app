import { Alert } from 'react-native';

import { NOW } from './database';
import { resetFakeSupabase } from './fake-supabase';
import { releaseQueryTimers } from './query-timers';
import { closeScreens } from './render-screen';
import { setRouteParams } from './route-params';

jest.mock('@/shared/lib/supabase', () => jest.requireActual('./fake-supabase'));
jest.mock('react-native-worklets', () => jest.requireActual('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => jest.requireActual('react-native-reanimated/mock'));

const REAL_TIMERS: FakeableAPI[] = [
  'cancelAnimationFrame',
  'clearImmediate',
  'clearInterval',
  'clearTimeout',
  'nextTick',
  'performance',
  'queueMicrotask',
  'requestAnimationFrame',
  'setImmediate',
  'setInterval',
  'setTimeout',
];

releaseQueryTimers();

let alertSpy: jest.SpyInstance;

beforeEach(() => {
  jest.useFakeTimers({ now: NOW, doNotFake: REAL_TIMERS });
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  resetFakeSupabase();
  setRouteParams({});
});

afterEach(() => {
  closeScreens();
  alertSpy.mockRestore();
  jest.clearAllMocks();
});
