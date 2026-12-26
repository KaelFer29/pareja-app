import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import NotesScreen from '@/app/(app)/(tabs)/notes';
import NoteScreen from '@/app/(app)/notes/[id]';
import NewNoteScreen from '@/app/(app)/notes/new';

import { lastAlertText, pressAlertButton } from '../support/alerts';
import { noteRow } from '../support/database';
import {
  arrangeDatabase,
  failNext,
  holdNext,
  realtime,
  recordedCalls,
} from '../support/fake-supabase';
import { press, pullToRefresh, replaceText, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

const REPLY = 'Escribe una respuesta';

const PINNED_COLUMNS = 1;
const LOOSE_COLUMNS = 2;

async function dropInOrder(ids: string[], columns = LOOSE_COLUMNS) {
  const data = ids.map((id) => noteRow({ id, pinned: columns === PINNED_COLUMNS }));
  const group = screen
    .getAllByTestId('sortable-grid')
    .find((grid) => grid.props.columns === columns);
  fireEvent(group!, 'dragEnd', { data });
  await settle();
}

describe('note board', () => {
  test('shows the pinned notes across and the others in two columns', async () => {
    const view = await renderScreen(NotesScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('a note without title uses the whole paper for its text', async () => {
    arrangeDatabase(({ notes }) => {
      notes.push(noteRow({ id: 'note-long', title: 'Con texto', pinned: false, position: 3 }));
    });
    const view = await renderScreen(NotesScreen);
    expect(view.getByText(/Te quiero mucho/).props.numberOfLines).toBe(4);
    expect(view.getByText(/Con texto/).props.numberOfLines).toBe(2);
  });

  test('invites to write the first one', async () => {
    arrangeDatabase((database) => {
      database.notes = [];
    });
    const view = await renderScreen(NotesScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('a note whose author has no name or already left is from somebody', async () => {
    arrangeDatabase(({ profiles, notes }) => {
      profiles.forEach((profile) => Object.assign(profile, { display_name: '' }));
      notes.push(noteRow({ id: 'note-orphan', title: 'Huérfana', author_id: null, position: 9 }));
    });
    const view = await renderScreen(NotesScreen);
    expect(view.getAllByText(/^Alguien · /)).toHaveLength(view.getAllByText(/ · /).length);
    expect(view.getByText(/Huérfana/)).toBeOnTheScreen();
  });

  test('a loading failure can be retried', async () => {
    failNext('notes');
    const view = await renderScreen(NotesScreen);
    expect(view.getByText('No se pudieron cargar las notas')).toBeOnTheScreen();
    await press('Reintentar');
    expect(view.getByLabelText('Compras')).toBeOnTheScreen();
  });

  test('opens a note and the editor for a new one', async () => {
    await renderScreen(NotesScreen);
    await press('Compras');
    await press('Nueva nota');
    expect(jest.mocked(router.push).mock.calls).toMatchSnapshot();
  });

  test('pulling down asks for the notes again', async () => {
    await renderScreen(NotesScreen);
    await pullToRefresh();
    expect(recordedCalls()).toMatchSnapshot();
  });

  test('pinned notes stay first when the order changes', async () => {
    arrangeDatabase(({ notes }) => {
      notes.push(noteRow({ id: 'note-third', title: 'Tercera', pinned: false, position: 3 }));
    });
    await renderScreen(NotesScreen);
    await dropInOrder(['note-third', 'note-love']);
    expect(recordedCalls('rpc.reorder_notes')).toMatchSnapshot();
  });

  test('ordering the pinned ones leaves the others after them', async () => {
    arrangeDatabase(({ notes }) => {
      notes.push(noteRow({ id: 'note-third', title: 'Tercera', pinned: true, position: 3 }));
    });
    await renderScreen(NotesScreen);
    await dropInOrder(['note-third', 'note-groceries'], PINNED_COLUMNS);
    const [call] = recordedCalls('rpc.reorder_notes');
    expect(call).toContain('["note-third","note-groceries","note-love"]');
  });

  test('dropping a note where it was saves nothing', async () => {
    await renderScreen(NotesScreen);
    await dropInOrder(['note-love']);
    expect(recordedCalls('rpc')).toEqual([]);
  });

  test('tells when the order could not be saved', async () => {
    failNext('rpc.reorder_notes');
    arrangeDatabase(({ notes }) => {
      notes.push(noteRow({ id: 'note-third', title: 'Tercera', pinned: false, position: 3 }));
    });
    await renderScreen(NotesScreen);
    await dropInOrder(['note-third', 'note-love']);
    expect(lastAlertText()).toMatchSnapshot();
  });
});

describe('note editor', () => {
  test('shows a note with its reactions and replies', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('shows when a note was deleted', async () => {
    const view = await renderScreen(NoteScreen, { id: 'missing' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('notes');
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('creates a note with its color', async () => {
    const view = await renderScreen(NewNoteScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('Título', ' Ideas ');
    await typeInto('Escribe tu nota', ' Ir a la playa ');
    await press('Celeste');
    await press('Guardar');
    expect(recordedCalls('notes.insert')).toMatchSnapshot();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('saves only when something changed', async () => {
    await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Guardar');
    expect(recordedCalls('notes.update')).toEqual([]);
    await press('Lila');
    await press('Guardar');
    expect(recordedCalls('notes.update')).toMatchSnapshot();
  });

  test('keeps the form open when saving fails', async () => {
    failNext('notes.update');
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await replaceText('Compras', 'Compras del mes');
    await press('Guardar');
    expect(
      view.getByText('No se pudo guardar la nota. Revisa tu conexión e inténtalo de nuevo.'),
    ).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
  });

  test('keeps what I am writing when my partner changes the note', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await replaceText('Compras', 'Mi borrador');
    arrangeDatabase(({ notes }) => {
      Object.assign(notes[0], { title: 'De Beto', updated_at: '2026-12-24T21:00:00Z' });
    });
    await view.client.invalidateQueries({ queryKey: ['notes'] });
    await settle();
    expect(view.getByDisplayValue('Mi borrador')).toBeOnTheScreen();
  });

  test('pins and unpins from the header', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Desfijar nota');
    expect(recordedCalls('notes.update')).toMatchSnapshot();
    expect(view.getByLabelText('Fijar nota')).toBeOnTheScreen();
  });

  test.each([
    { id: 'note-love', button: 'Fijar nota', failure: 'No se pudo fijar la nota' },
    { id: 'note-groceries', button: 'Desfijar nota', failure: 'No se pudo desfijar la nota' },
  ])('tells that $button failed', async ({ id, button, failure }) => {
    failNext('notes.update');
    await renderScreen(NoteScreen, { id });
    await press(button);
    expect(lastAlertText()).toBe(`${failure} | Revisa tu conexión e inténtalo de nuevo.`);
  });

  test('deletes a note only after confirming', async () => {
    await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Eliminar nota');
    expect(lastAlertText()).toMatchSnapshot();
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls('notes.delete')).toHaveLength(1);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('tells when a note could not be deleted', async () => {
    failNext('notes.delete');
    await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Eliminar nota');
    await pressAlertButton('Eliminar');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe('replies', () => {
  test('sends a reply and clears the field', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await typeInto(REPLY, ' Ya voy ');
    await press('Responder');
    expect(recordedCalls('note_replies.insert')).toMatchSnapshot();
    expect(view.getByPlaceholderText(REPLY).props.value).toBe('');
    expect(view.getByText('Ya voy')).toBeOnTheScreen();
  });

  test('keeps the text when a reply could not be sent', async () => {
    failNext('note_replies.insert');
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await typeInto(REPLY, 'Ya voy');
    await press('Responder');
    expect(lastAlertText()).toMatchSnapshot();
    expect(view.getByPlaceholderText(REPLY).props.value).toBe('Ya voy');
  });

  test('edits a reply in place', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Editar respuesta');
    expect(view.outline()).toMatchSnapshot();
    await replaceText('Yo compro', 'Yo compro todo');
    fireEvent.press(view.getAllByText('Guardar')[1]);
    await settle();
    expect(recordedCalls('note_replies.update')).toMatchSnapshot();
    expect(view.getByText('Yo compro todo')).toBeOnTheScreen();
  });

  test('cancels an edition without saving', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Editar respuesta');
    await replaceText('Yo compro', 'Otra cosa');
    await press('Cancelar edición');
    expect(view.getByText('Yo compro')).toBeOnTheScreen();
    expect(recordedCalls('note_replies')).toEqual([]);
  });

  test('tells when an edition could not be saved', async () => {
    failNext('note_replies.update');
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Editar respuesta');
    fireEvent.press(view.getAllByText('Guardar')[1]);
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('deletes a reply after confirming and stays on the note', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Eliminar respuesta');
    expect(lastAlertText()).toMatchSnapshot();
    await pressAlertButton('Eliminar');
    await settle();
    expect(view.queryByText('Yo compro')).toBeNull();
    expect(router.back).not.toHaveBeenCalled();
  });

  test('tells when a reply could not be deleted', async () => {
    failNext('note_replies.delete');
    await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Eliminar respuesta');
    await pressAlertButton('Eliminar');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
  });
});

test('tells that the order could not be saved even if the board is gone', async () => {
  const release = holdNext('rpc.reorder_notes');
  failNext('rpc.reorder_notes');
  arrangeDatabase(({ notes }) => {
    notes.push(noteRow({ id: 'note-third', title: 'Tercera', pinned: false, position: 3 }));
  });
  const view = await renderScreen(NotesScreen);
  await dropInOrder(['note-third', 'note-love']);
  expect(recordedCalls('rpc.reorder_notes')).toHaveLength(1);
  failNext('notes.select');
  await pullToRefresh();
  expect(view.getByText('No se pudieron cargar las notas')).toBeOnTheScreen();
  release();
  await settle();
  expect(lastAlertText()).toMatch(/No se pudo guardar el orden/);
});

describe('replies on a slow connection', () => {
  test('the field is free as soon as the reply is saved', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await typeInto(REPLY, 'Ya voy');
    holdNext('note_replies.select');
    await press('Responder');
    expect(recordedCalls('note_replies.insert')).toHaveLength(1);
    expect(view.getByPlaceholderText(REPLY).props.value).toBe('');
    expect(view.getByText('Responder')).toBeOnTheScreen();
  });

  test('tells that an edition failed even if its editor was closed', async () => {
    const release = holdNext('note_replies.update');
    failNext('note_replies.update');
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Editar respuesta');
    fireEvent.press(view.getAllByText('Guardar')[1]);
    await press('Cancelar edición');
    expect(lastAlertText()).toBeNull();
    release();
    await settle();
    expect(lastAlertText()).toMatch(/No se pudo guardar la respuesta/);
  });

  test('tells that a removal failed even while editing the reply', async () => {
    const release = holdNext('note_replies.delete');
    failNext('note_replies.delete');
    await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Eliminar respuesta');
    await pressAlertButton('Eliminar');
    await press('Editar respuesta');
    release();
    await settle();
    expect(lastAlertText()).toMatch(/No se pudo eliminar la respuesta/);
  });
});

describe('reactions', () => {
  test('adds, changes and removes my reaction', async () => {
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Reaccionar 🔥');
    expect(view.getByText('Tú reaccionaste 🔥')).toBeOnTheScreen();
    await press('Reaccionar 👏');
    await press('Quitar reacción 👏');
    expect(recordedCalls('reactions').filter((call) => !call.includes('select'))).toMatchSnapshot();
    expect(view.getByText('Toca un emoji para reaccionar')).toBeOnTheScreen();
  });

  test('goes back when a reaction could not be saved', async () => {
    failNext('reactions.insert');
    const view = await renderScreen(NoteScreen, { id: 'note-groceries' });
    await press('Reaccionar 🔥');
    expect(lastAlertText()).toMatchSnapshot();
    expect(view.getByText('Toca un emoji para reaccionar')).toBeOnTheScreen();
  });
});

test('screens leave the realtime channels to the layout', async () => {
  await renderScreen(NotesScreen);
  expect(realtime.names()).toEqual(['couple:couple-1']);
});
