import { router } from 'expo-router';
import type { ComponentType } from 'react';

import NewEventScreen from '@/app/(app)/calendar/new';
import NewDateScreen from '@/app/(app)/dates/new';
import NoteScreen from '@/app/(app)/notes/[id]';
import NewNoteScreen from '@/app/(app)/notes/new';
import PetScreen from '@/app/(app)/pet';
import NewPhotoScreen from '@/app/(app)/photos/new';
import NewPlaceScreen from '@/app/(app)/places/new';
import NewTodoScreen from '@/app/(app)/todos/new';
import { setPendingPhotos } from '@/features/photos/pending-photos';

import { failNext, holdNext, recordedCalls } from '../support/fake-supabase';
import { pickDate, press, pressTwice, typeInto } from '../support/interactions';
import { renderScreen } from '../support/render-screen';

type Case = {
  what: string;
  Screen: ComponentType;
  params?: Record<string, string>;
  fill: () => Promise<void>;
  button: string;
  saves: string;
};

const FORMS: Case[] = [
  {
    what: 'a plan',
    Screen: NewEventScreen,
    params: { day: '2026-12-31' },
    fill: () => typeInto('Por ejemplo, Cena en nuestro lugar', 'Fiesta'),
    button: 'Guardar',
    saves: 'events.insert',
  },
  {
    what: 'a date',
    Screen: NewDateScreen,
    fill: async () => {
      await typeInto('Por ejemplo, Aniversario', 'Cumpleaños');
      await press('Fecha');
      await pickDate(new Date(2026, 4, 3));
    },
    button: 'Guardar',
    saves: 'important_dates.insert',
  },
  {
    what: 'a place',
    Screen: NewPlaceScreen,
    params: { lat: '-33.3', lng: '-70.5', name: 'Mirador' },
    fill: async () => undefined,
    button: 'Guardar',
    saves: 'places.insert',
  },
  {
    what: 'a todo',
    Screen: NewTodoScreen,
    fill: () => typeInto('Por ejemplo, Pagar la cuenta de la luz', 'Regar'),
    button: 'Guardar',
    saves: 'todos.insert',
  },
  {
    what: 'a note',
    Screen: NewNoteScreen,
    fill: () => typeInto('Escribe tu nota', 'Pan'),
    button: 'Guardar',
    saves: 'notes.insert',
  },
  {
    what: 'a photo',
    Screen: NewPhotoScreen,
    fill: async () => undefined,
    button: 'Compartir',
    saves: 'rpc.share_photos',
  },
];

beforeEach(() => {
  setPendingPhotos([{ uri: 'file://picked.jpg', width: 900, height: 1200 }]);
});

test.each(FORMS)(
  'tapping twice saves $what once',
  async ({ Screen, params, fill, button, saves }) => {
    await renderScreen(Screen, params);
    await fill();
    await pressTwice(button);
    expect(recordedCalls(saves)).toHaveLength(1);
    expect(router.back).toHaveBeenCalledTimes(1);
  },
);

test.each(FORMS)(
  '$what can be saved again after a failure',
  async ({ Screen, params, fill, button, saves }) => {
    failNext(saves);
    await renderScreen(Screen, params);
    await fill();
    await press(button);
    expect(router.back).not.toHaveBeenCalled();
    await press(button);
    expect(recordedCalls(saves)).toHaveLength(2);
    expect(router.back).toHaveBeenCalledTimes(1);
  },
);

test('tapping twice sends one reply, and the next one can be sent', async () => {
  await renderScreen(NoteScreen, { id: 'note-groceries' });
  await typeInto('Escribe una respuesta', 'Voy');
  await pressTwice('Responder');
  expect(recordedCalls('note_replies.insert')).toHaveLength(1);
  holdNext('note_replies.insert');
  await typeInto('Escribe una respuesta', 'Llegué');
  await press('Responder');
  expect(recordedCalls('note_replies.insert')).toHaveLength(2);
});

test('tapping twice schedules an outing once and opens its plan', async () => {
  await renderScreen(PetScreen);
  await press('Mañana');
  await pressTwice('Agendar');
  expect(recordedCalls('rpc.schedule_outing')).toHaveLength(1);
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: '/calendar/[id]',
    params: { id: 'event-dinner' },
  });
});
