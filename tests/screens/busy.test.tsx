import * as MediaLibrary from 'expo-media-library';
import type { ComponentType } from 'react';

import OnboardingScreen from '@/app/(onboarding)/index';
import EventScreen from '@/app/(app)/calendar/[id]';
import NoteScreen from '@/app/(app)/notes/[id]';
import PetScreen from '@/app/(app)/pet';
import PhotoScreen from '@/app/(app)/photos/[id]';
import SettingsScreen from '@/app/(app)/settings';

import { pressAlertButton } from '../support/alerts';
import { arrangeDatabase, holdNext, recordedCalls } from '../support/fake-supabase';
import { press, replaceText, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

const never = () => new Promise<never>(() => undefined);

async function confirmDeletion(button: string) {
  await press(button);
  await pressAlertButton('Eliminar');
  await settle();
}

type Case = {
  what: string;
  Screen: ComponentType;
  id?: string;
  holds: string;
  start: () => Promise<void>;
};

const CASES: Case[] = [
  {
    what: 'saving a plan',
    Screen: EventScreen,
    id: 'event-dinner',
    holds: 'events.update',
    start: () => press('Guardar'),
  },
  {
    what: 'deleting a plan',
    Screen: EventScreen,
    id: 'event-dinner',
    holds: 'events.delete',
    start: () => confirmDeletion('Eliminar plan'),
  },
  {
    what: 'deleting a photo',
    Screen: PhotoScreen,
    id: 'photo-beach',
    holds: 'storage.photos.remove',
    start: () => confirmDeletion('Eliminar foto'),
  },
  {
    what: 'saving a description',
    Screen: PhotoScreen,
    id: 'photo-beach',
    holds: 'photos.update',
    start: async () => {
      await press('Editar descripción');
      await press('Guardar descripción');
    },
  },
  {
    what: 'sending a reply',
    Screen: NoteScreen,
    id: 'note-groceries',
    holds: 'note_replies.insert',
    start: async () => {
      await typeInto('Escribe una respuesta', 'Voy');
      await press('Responder');
    },
  },
  {
    what: 'pinning a note',
    Screen: NoteScreen,
    id: 'note-groceries',
    holds: 'notes.update',
    start: () => press('Desfijar nota'),
  },
  {
    what: 'feeding the pet',
    Screen: PetScreen,
    holds: 'rpc.care_for_pet',
    start: () => press('Alimentar'),
  },
  {
    what: 'saving my name',
    Screen: SettingsScreen,
    holds: 'profiles.update',
    start: async () => {
      await replaceText('Ana', 'Anita');
      await press('Guardar nombre');
    },
  },
];

test.each(CASES)('$what shows that it is busy', async ({ Screen, id, holds, start }) => {
  holdNext(holds);
  const view = await renderScreen(Screen, id ? { id } : {});
  await start();
  expect(recordedCalls(holds)).toHaveLength(1);
  expect(view.outline()).toMatchSnapshot();
});

test('downloading a photo shows that it is busy', async () => {
  jest.mocked(MediaLibrary.Asset.create).mockImplementationOnce(never);
  const view = await renderScreen(PhotoScreen, { id: 'photo-beach' });
  await press('Descargar foto');
  expect(view.queryByLabelText('Descargar foto')).toBeNull();
  expect(view.outline()).toMatchSnapshot();
});

test('creating the couple shows that it is busy and ignores more taps', async () => {
  arrangeDatabase((database) => {
    database.couples = [];
  });
  holdNext('rpc.create_couple');
  const view = await renderScreen(OnboardingScreen);
  await press('Crear pareja');
  await press('Crear pareja');
  expect(recordedCalls('rpc.create_couple')).toHaveLength(1);
  expect(view.outline()).toMatchSnapshot();
});
