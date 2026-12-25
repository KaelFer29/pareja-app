import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { useEventsRealtime } from '@/features/calendar/realtime';
import { useCoupleRealtime } from '@/features/couple/realtime';
import { useImportantDatesRealtime } from '@/features/dates/realtime';
import { useNotesRealtime } from '@/features/notes/realtime';
import { useNudgesRealtime } from '@/features/nudges/realtime';
import { usePetRealtime } from '@/features/pet/realtime';
import { usePhotosRealtime } from '@/features/photos/realtime';
import { usePlacesRealtime } from '@/features/places/realtime';
import { useReactionsRealtime } from '@/features/reactions/realtime';
import { useTodosRealtime } from '@/features/todos/realtime';

import { COUPLE_ID, MY_ID, PARTNER_ID } from '../support/database';
import { realtime } from '../support/fake-supabase';

type RealtimeHook = (coupleId: string | undefined) => void;

function listen(useRealtime: RealtimeHook, { hasCouple = true } = {}) {
  const coupleId = hasCouple ? COUPLE_ID : undefined;
  const client = new QueryClient();
  const refreshed = jest.spyOn(client, 'invalidateQueries').mockResolvedValue(undefined);
  const { unmount } = renderHook(() => useRealtime(coupleId), {
    wrapper: ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  const refreshedKeys = () => {
    const keys = refreshed.mock.calls.map(([filters]) => filters?.queryKey);
    refreshed.mockClear();
    return keys;
  };
  return { unmount, refreshedKeys };
}

const SUBSCRIPTIONS: { hook: RealtimeHook; tables: string[]; key: string[] }[] = [
  { hook: useEventsRealtime, tables: ['events'], key: ['events'] },
  { hook: useImportantDatesRealtime, tables: ['important_dates'], key: ['important-dates'] },
  { hook: useNotesRealtime, tables: ['notes', 'note_replies'], key: ['notes'] },
  { hook: usePetRealtime, tables: ['pets', 'pet_outings'], key: ['pet'] },
  { hook: usePhotosRealtime, tables: ['photos'], key: ['photos', 'list', COUPLE_ID] },
  { hook: usePlacesRealtime, tables: ['places'], key: ['places'] },
  { hook: useReactionsRealtime, tables: ['reactions'], key: ['reactions'] },
  { hook: useTodosRealtime, tables: ['todos'], key: ['todos'] },
];

describe.each(SUBSCRIPTIONS)('$hook.name', ({ hook, tables, key }) => {
  test.each(tables)('refreshes when a row of %s is added or changed', (table) => {
    const { refreshedKeys } = listen(hook);
    realtime.emit(table, 'INSERT');
    realtime.emit(table, 'UPDATE');
    expect(refreshedKeys()).toEqual([key, key]);
  });

  test('waits until there is a couple and closes its channel', () => {
    listen(hook, { hasCouple: false });
    expect(realtime.names()).toEqual([]);
    const { unmount } = listen(hook);
    expect(realtime.names()).toHaveLength(1);
    unmount();
    expect(realtime.names()).toEqual([]);
  });
});

test('deleted rows refresh every list', () => {
  const missed = SUBSCRIPTIONS.flatMap(({ hook, tables }) =>
    tables.filter((table) => {
      const { refreshedKeys, unmount } = listen(hook);
      realtime.emit(table, 'DELETE');
      unmount();
      return refreshedKeys().length === 0;
    }),
  );
  expect(missed).toEqual(['note_replies', 'pet_outings']);
});

test('confirming the subscription recovers what was missed', () => {
  const forgotten = SUBSCRIPTIONS.filter(({ hook }) => {
    const { refreshedKeys, unmount } = listen(hook);
    realtime.confirmSubscriptions();
    unmount();
    return refreshedKeys().length === 0;
  });
  expect(forgotten.map(({ hook }) => hook.name)).toEqual(['useReactionsRealtime']);
});

describe('useCoupleRealtime', () => {
  test.each([
    ['couples', 'UPDATE'],
    ['couple_members', 'INSERT'],
    ['profiles', 'UPDATE'],
  ] as const)('refreshes the couple when %s gets an %s', (table, change) => {
    const { refreshedKeys } = listen(useCoupleRealtime);
    realtime.emit(table, change);
    expect(refreshedKeys()).toEqual([['couple']]);
  });

  test('recovers what was missed', () => {
    const { refreshedKeys } = listen(useCoupleRealtime);
    realtime.confirmSubscriptions();
    expect(refreshedKeys()).toEqual([['couple']]);
  });
});

describe('useNudgesRealtime', () => {
  const onReceive = jest.fn();
  const useMyNudges = (coupleId: string | undefined) =>
    useNudgesRealtime(coupleId, MY_ID, onReceive);

  test('tells about the nudges of my partner and ignores mine', () => {
    const { refreshedKeys } = listen(useMyNudges);
    realtime.emit('nudges', 'INSERT', { id: 'mine', sender_id: MY_ID });
    expect(refreshedKeys()).toEqual([]);
    realtime.emit('nudges', 'INSERT', { id: 'theirs', sender_id: PARTNER_ID });
    expect(refreshedKeys()).toEqual([['nudges']]);
    expect(onReceive.mock.calls).toEqual([[{ id: 'theirs', sender_id: PARTNER_ID }]]);
  });

  test('recovers what was missed', () => {
    const { refreshedKeys } = listen(useMyNudges);
    realtime.confirmSubscriptions();
    expect(refreshedKeys()).toEqual([['nudges']]);
  });
});
