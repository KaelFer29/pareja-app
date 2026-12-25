import { QueryClient, QueryClientProvider, type UseMutationResult } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { useCreateEvent, useDeleteEvent, useUpdateEvent } from '@/features/calendar/hooks';
import { useCreateCouple, useJoinCouple, useUpdateStartedOn } from '@/features/couple/hooks';
import {
  useCreateImportantDate,
  useDeleteImportantDate,
  useUpdateImportantDate,
} from '@/features/dates/hooks';
import {
  useCreateNote,
  useCreateNoteReply,
  useDeleteNote,
  useDeleteNoteReply,
  useReorderNotes,
  useUpdateNote,
  useUpdateNoteReply,
} from '@/features/notes/hooks';
import {
  useAdoptPet,
  useCareForPet,
  useDismissOuting,
  useRenamePet,
  useScheduleOuting,
} from '@/features/pet/hooks';
import { useDeletePhoto, useSharePhotos, useUpdatePhotoCaption } from '@/features/photos/hooks';
import { useCreatePlace, useDeletePlace, useUpdatePlace } from '@/features/places/hooks';
import {
  useUpdateAvatar,
  useUpdateColor,
  useUpdateMood,
  useUpdateNotificationPrefs,
  useUpdateProfile,
} from '@/features/profile/hooks';
import { useChangeReaction } from '@/features/reactions/hooks';
import { useCreateTodo, useDeleteTodo, useToggleTodo, useUpdateTodo } from '@/features/todos/hooks';

import { COUPLE_ID, MY_ID } from '../support/database';
import { failNext, recordedCalls } from '../support/fake-supabase';
import { settle } from '../support/render-screen';

type AnyMutation = Pick<UseMutationResult<unknown, Error, never>, 'mutateAsync' | 'isPending'>;

type Case = [name: string, useMutation: () => AnyMutation, input: unknown];

const event = {
  title: ' Cine ',
  details: '',
  startsOn: '2026-12-30',
  endsOn: '2026-12-30',
  startTime: null,
  endTime: '10:00',
  ownerId: null,
};
const date = { title: ' Boda ', date: '2027-05-01', repeatsYearly: false };
const place = { name: ' Cerro ', note: ' x ', visitedOn: null, latitude: -33, longitude: -70 };
const todo = { content: ' Pan ', ownerId: null, dueOn: null };
const note = { title: ' A ', content: ' B ', color: 'sky' };
const image = { uri: 'file://a.jpg', width: 10, height: 10 };
const reactionTarget = { kind: 'photo' as const, id: 'photo-beach', coupleId: COUPLE_ID };

const CASES: Case[] = [
  ['create event', useCreateEvent, { coupleId: COUPLE_ID, ...event }],
  ['update event', useUpdateEvent, { id: 'event-dinner', ...event }],
  ['delete event', useDeleteEvent, 'event-dinner'],
  ['create date', useCreateImportantDate, { coupleId: COUPLE_ID, ...date }],
  ['update date', useUpdateImportantDate, { id: 'date-moving', ...date }],
  ['delete date', useDeleteImportantDate, 'date-moving'],
  ['create place', useCreatePlace, { coupleId: COUPLE_ID, ...place }],
  ['update place', useUpdatePlace, { id: 'place-cafe', ...place }],
  ['delete place', useDeletePlace, 'place-cafe'],
  ['create todo', useCreateTodo, { coupleId: COUPLE_ID, ...todo }],
  ['update todo', useUpdateTodo, { id: 'todo-bill', ...todo }],
  ['delete todo', useDeleteTodo, 'todo-bill'],
  ['finish todo', () => useToggleTodo(COUPLE_ID), { id: 'todo-bill', done: true }],
  ['recover todo', () => useToggleTodo(COUPLE_ID), { id: 'todo-done', done: false }],
  ['create note', useCreateNote, { coupleId: COUPLE_ID, ...note }],
  ['update note', useUpdateNote, { id: 'note-love', ...note }],
  ['pin note', useUpdateNote, { id: 'note-love', pinned: true }],
  ['delete note', useDeleteNote, 'note-love'],
  ['reorder notes', () => useReorderNotes(COUPLE_ID), ['note-love', 'note-groceries']],
  [
    'create reply',
    useCreateNoteReply,
    { coupleId: COUPLE_ID, noteId: 'note-love', content: ' Sí ' },
  ],
  ['update reply', useUpdateNoteReply, { id: 'reply-mine', content: ' No ' }],
  ['delete reply', () => useDeleteNoteReply('note-groceries'), 'reply-mine'],
  ['upload photo', useSharePhotos, { coupleId: COUPLE_ID, images: [image], caption: ' ' }],
  ['describe photo', useUpdatePhotoCaption, { id: 'photo-beach', caption: ' ' }],
  [
    'delete photo',
    useDeletePhoto,
    { id: 'photo-beach', images: [{ storage_path: 'couple-1/photo-beach.jpg' }] },
  ],
  ['adopt pet', useAdoptPet, ' Canela '],
  ['care for pet', useCareForPet, 'feed'],
  ['rename pet', useRenamePet, { coupleId: COUPLE_ID, name: ' Canela ' }],
  [
    'schedule outing',
    () => useScheduleOuting(COUPLE_ID),
    { outingId: 'outing-icecream', day: '2026-12-30' },
  ],
  ['dismiss outing', () => useDismissOuting(COUPLE_ID), 'outing-icecream'],
  ['create couple', useCreateCouple, undefined],
  ['join couple', useJoinCouple, 'ABC234'],
  ['set first day', useUpdateStartedOn, { coupleId: COUPLE_ID, startedOn: '2025-01-01' }],
  ['change name', useUpdateProfile, { userId: MY_ID, displayName: 'Anita' }],
  ['change mood', useUpdateMood, { userId: MY_ID, emoji: null, text: ' ' }],
  ['change color', useUpdateColor, { userId: MY_ID, color: 'sky' }],
  ['change notifications', useUpdateNotificationPrefs, { userId: MY_ID, prefs: { notes: false } }],
  ['change picture', useUpdateAvatar, { userId: MY_ID, image, previousPath: null }],
  [
    'react',
    () => useChangeReaction(MY_ID),
    { target: reactionTarget, emoji: '🔥', current: undefined },
  ],
] as Case[];

function watchCache() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const operations: string[] = [];
  const note = (name: string, key: unknown) => operations.push(`${name} ${JSON.stringify(key)}`);
  const setQueryData = client.setQueryData.bind(client);

  jest.spyOn(client, 'setQueryData').mockImplementation((key, value) => {
    note('set', key);
    return setQueryData(key, value as never);
  });
  jest.spyOn(client, 'invalidateQueries').mockImplementation(async (filters) => {
    note('refresh', filters?.queryKey);
  });
  jest.spyOn(client, 'removeQueries').mockImplementation((filters) => {
    note('forget', filters?.queryKey);
  });
  return { client, operations };
}

function renderMutation(useMutation: () => AnyMutation, client: QueryClient) {
  return renderHook(useMutation, {
    wrapper: ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  }).result;
}

async function run(useMutation: () => AnyMutation, input: unknown) {
  const { client, operations } = watchCache();
  const mutation = renderMutation(useMutation, client);
  await act(async () => {
    await mutation.current.mutateAsync(input as never).catch(() => undefined);
  });
  await settle();
  return operations;
}

async function staysBusyWhileRefreshing(useMutation: () => AnyMutation, input: unknown) {
  const { client } = watchCache();
  jest.mocked(client.invalidateQueries).mockReturnValue(new Promise(() => undefined));
  const mutation = renderMutation(useMutation, client);
  act(() => void mutation.current.mutateAsync(input as never));
  await settle();
  return mutation.current.isPending;
}

test.each(CASES)('%s: what it saves and what it refreshes', async (_name, useMutation, input) => {
  const operations = await run(useMutation, input);
  expect([...recordedCalls(), ...operations]).toMatchSnapshot();
});

test.each([
  ['finish todo', 'todos.update'],
  ['reorder notes', 'rpc.reorder_notes'],
  ['change mood', 'profiles.update'],
  ['change notifications', 'profiles.update'],
  ['react', 'reactions.insert'],
  ['create event', 'events.insert'],
  ['delete note', 'notes.delete'],
])('%s: what it undoes when it fails', async (name, target) => {
  const [, useMutation, input] = CASES.find(([item]) => item === name)!;
  failNext(target);
  expect(await run(useMutation, input)).toMatchSnapshot();
});

test('only what needs the fresh data on screen waits for it', async () => {
  const waiting: string[] = [];
  for (const [name, useMutation, input] of CASES) {
    if (await staysBusyWhileRefreshing(useMutation, input)) waiting.push(name);
  }
  expect(waiting).toEqual([
    'upload photo',
    'create couple',
    'join couple',
    'set first day',
    'change name',
    'change mood',
    'change color',
    'change notifications',
    'change picture',
  ]);
});
