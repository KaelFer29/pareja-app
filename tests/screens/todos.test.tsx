import { router } from 'expo-router';

import TodosScreen from '@/app/(app)/(tabs)/todos';
import TodoScreen from '@/app/(app)/todos/[id]';
import NewTodoScreen from '@/app/(app)/todos/new';

import { lastAlertText, pressAlertButton } from '../support/alerts';
import { todoRow } from '../support/database';
import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import { longPress, pickDate, press, pullToRefresh, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

describe('todo board', () => {
  test('groups what is pending by owner and shows the history of the month', async () => {
    const view = await renderScreen(TodosScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('invites to write the first one', async () => {
    arrangeDatabase((database) => {
      database.todos = [];
    });
    const view = await renderScreen(TodosScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('long lists open and close by pages', async () => {
    arrangeDatabase(({ todos }) => {
      for (const index of [1, 2, 3, 4, 5, 6, 7]) {
        todos.push(todoRow({ id: `todo-${index}`, content: `Tarea ${index}`, due_on: null }));
      }
    });
    const view = await renderScreen(TodosScreen);
    expect(view.queryByText('Tarea 7')).toBeNull();
    expect(view.outline()).toMatchSnapshot();
    await press('Ver 3 más');
    expect(view.getByText('Tarea 7')).toBeOnTheScreen();
    await press('Ver menos');
    expect(view.queryByText('Tarea 7')).toBeNull();
  });

  test('marking one as done takes it off the list and saves it', async () => {
    const view = await renderScreen(TodosScreen);
    await press('Marcar como hecho: Pagar la luz');
    expect(recordedCalls('todos.update')).toMatchSnapshot();
    expect(view.queryByLabelText('Marcar como hecho: Pagar la luz')).toBeNull();
  });

  test('puts it back when it could not be saved', async () => {
    failNext('todos.update');
    const view = await renderScreen(TodosScreen);
    await press('Marcar como hecho: Pagar la luz');
    expect(lastAlertText()).toMatchSnapshot();
    expect(view.getByLabelText('Marcar como hecho: Pagar la luz')).toBeOnTheScreen();
  });

  test('a done one can be recovered from the history', async () => {
    const view = await renderScreen(TodosScreen);
    await press('Desmarcar: Regar las plantas');
    expect(recordedCalls('todos.update')).toMatchSnapshot();
    expect(view.getByLabelText('Marcar como hecho: Regar las plantas')).toBeOnTheScreen();
  });

  test('tells when a done one could not be recovered', async () => {
    failNext('todos.update');
    await renderScreen(TodosScreen);
    await press('Desmarcar: Regar las plantas');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('the history moves by month from the first done one until today', async () => {
    arrangeDatabase(({ todos }) => {
      todos.push(
        todoRow({
          id: 'todo-old',
          content: 'Renovar el carnet',
          done: true,
          done_at: '2026-11-20T20:00:00Z',
          done_by: 'someone-else',
        }),
      );
    });
    const view = await renderScreen(TodosScreen);
    await press('Mes anterior');
    expect(view.outline()).toMatchSnapshot();
    await press('Mes siguiente');
    expect(view.getByText('Regar las plantas')).toBeOnTheScreen();
  });

  test('a history failure can be retried', async () => {
    failNext('todos.select("*").eq("couple_id", "couple-1").eq("done", true)');
    const view = await renderScreen(TodosScreen);
    expect(view.getByText('No se pudo cargar el historial.')).toBeOnTheScreen();
    await press('Reintentar');
    expect(view.getByText('Regar las plantas')).toBeOnTheScreen();
  });

  test('a tap opens the whole text and a long press opens the editor', async () => {
    const view = await renderScreen(TodosScreen);
    await press('Pagar la luz');
    expect(view.outline()).toMatchSnapshot();
    await longPress('Pagar la luz');
    expect(jest.mocked(router.push).mock.calls).toMatchSnapshot();
  });

  test('pulling down asks for the list again', async () => {
    await renderScreen(TodosScreen);
    await pullToRefresh();
    expect(recordedCalls()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('todos.select("*").eq("couple_id", "couple-1").eq("done", false)');
    const view = await renderScreen(TodosScreen);
    expect(view.outline()).toMatchSnapshot();
  });
});

describe('todo form', () => {
  test('shows a saved one with its due date', async () => {
    const view = await renderScreen(TodoScreen, { id: 'todo-bill' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('shows when it was deleted', async () => {
    const view = await renderScreen(TodoScreen, { id: 'missing' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('todos');
    const view = await renderScreen(TodoScreen, { id: 'todo-bill' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('creates one in a single line with owner and date', async () => {
    const view = await renderScreen(NewTodoScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('Por ejemplo, Pagar la cuenta de la luz', ' Comprar\npan ');
    await press('De Beto');
    await press('Para cuándo (opcional)');
    await pickDate(new Date(2026, 11, 30));
    await press('Guardar');
    expect(recordedCalls('todos.insert')).toMatchSnapshot();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('removes the due date', async () => {
    await renderScreen(TodoScreen, { id: 'todo-bill' });
    await press('Quitar fecha');
    await press('Guardar');
    expect(recordedCalls('todos.update')).toMatchSnapshot();
  });

  test('keeps the form open when saving fails', async () => {
    failNext('todos.update');
    const view = await renderScreen(TodoScreen, { id: 'todo-bill' });
    await press('Guardar');
    expect(view.outline()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });

  test('deletes one only after confirming', async () => {
    await renderScreen(TodoScreen, { id: 'todo-bill' });
    await press('Eliminar pendiente');
    expect(lastAlertText()).toMatchSnapshot();
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls('todos.delete')).toHaveLength(1);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('tells when it could not be deleted', async () => {
    failNext('todos.delete');
    await renderScreen(TodoScreen, { id: 'todo-bill' });
    await press('Eliminar pendiente');
    await pressAlertButton('Eliminar');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});
