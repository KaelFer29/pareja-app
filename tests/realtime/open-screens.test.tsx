import { act } from '@testing-library/react-native';
import type { ComponentType } from 'react';

import NoteScreen from '@/app/(app)/notes/[id]';
import PhotoScreen from '@/app/(app)/photos/[id]';
import { useNotesRealtime } from '@/features/notes/realtime';
import { usePhotosRealtime } from '@/features/photos/realtime';
import { useReactionsRealtime } from '@/features/reactions/realtime';

import { COUPLE_ID, PARTNER_ID } from '../support/database';
import { arrangeDatabase, failNext, realtime, recordedCalls } from '../support/fake-supabase';
import { press, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

async function openListening(
  Screen: ComponentType,
  useRealtime: (coupleId: string) => void,
  id: string,
) {
  function ListeningScreen() {
    useRealtime(COUPLE_ID);
    return <Screen />;
  }
  return renderScreen(ListeningScreen, { id });
}

async function receive(change: () => void) {
  await act(async () => change());
  await settle();
}

describe('an open photo', () => {
  test('shows the description that my partner just changed', async () => {
    const view = await openListening(PhotoScreen, usePhotosRealtime, 'photo-beach');
    arrangeDatabase(({ photos }) => {
      Object.assign(photos[0], { caption: 'Reñaca' });
    });
    await receive(() => realtime.emit('photos', 'UPDATE'));
    expect(view.getByText(/Reñaca/)).toBeOnTheScreen();
  });

  test('says that my partner deleted it', async () => {
    const view = await openListening(PhotoScreen, usePhotosRealtime, 'photo-beach');
    arrangeDatabase((database) => {
      database.photos = [];
    });
    await receive(() => realtime.emit('photos', 'DELETE'));
    expect(view.getByText('Esta foto ya no existe')).toBeOnTheScreen();
  });
});

test.each([
  [
    'photo',
    PhotoScreen,
    usePhotosRealtime,
    'photo-beach',
    'photos',
    'Cuéntale algo sobre esta foto (opcional)',
  ],
  ['note', NoteScreen, useNotesRealtime, 'note-groceries', 'notes', 'Escribe tu nota'],
] as const)(
  'a refresh that fails keeps what I am writing on an open %s',
  async (item, Screen, useRealtime, id, table, field) => {
    const view = await openListening(Screen, useRealtime, id);
    if (item === 'photo') await press('Editar descripción');
    await typeInto(field, 'Algo a medio escribir');
    failNext(`${table}.select`);
    await receive(() => realtime.emit(table, 'UPDATE'));
    expect(recordedCalls(`${table}.select`)).not.toEqual([]);
    expect(view.getByDisplayValue('Algo a medio escribir')).toBeOnTheScreen();
  },
);

test('an open note loses the reply that my partner deleted', async () => {
  const view = await openListening(NoteScreen, useNotesRealtime, 'note-groceries');
  expect(view.getByText('Gracias')).toBeOnTheScreen();
  arrangeDatabase((database) => {
    database.note_replies = database.note_replies.filter((reply) => reply.id !== 'reply-partner');
  });
  await receive(() => realtime.emit('note_replies', 'DELETE'));
  expect(view.queryByText('Gracias')).toBeNull();
});

test('a reaction sent while I was offline shows when I am back', async () => {
  const view = await openListening(NoteScreen, useReactionsRealtime, 'note-groceries');
  arrangeDatabase(({ reactions }) => {
    reactions.push({ id: 'new', note_id: 'note-groceries', user_id: PARTNER_ID, emoji: '🔥' });
  });
  await receive(() => realtime.confirmSubscriptions());
  expect(view.getByText('Beto reaccionó 🔥')).toBeOnTheScreen();
});
