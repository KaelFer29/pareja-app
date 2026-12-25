import { act, renderHook } from '@testing-library/react-native';

import { useNow } from './use-now';

const MINUTE_MS = 60_000;

afterEach(() => {
  jest.useRealTimers();
});

test('moves with the clock while the screen stays open', () => {
  const start = new Date('2026-12-24T21:00:00Z');
  jest.useFakeTimers({ now: start });
  const { result, unmount } = renderHook(() => useNow());
  expect(result.current).toEqual(start);
  act(() => {
    jest.advanceTimersByTime(MINUTE_MS);
  });
  expect(result.current).toEqual(new Date(start.getTime() + MINUTE_MS));
  unmount();
  expect(jest.getTimerCount()).toBe(0);
});
