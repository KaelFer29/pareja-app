import { router } from 'expo-router';

import DateScreen from '@/app/(app)/dates/[id]';
import DatesScreen from '@/app/(app)/dates/index';
import NewDateScreen from '@/app/(app)/dates/new';

import { lastAlertText, pressAlertButton } from '../support/alerts';
import { importantDateRow } from '../support/database';
import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import {
  openPicker,
  pickDate,
  press,
  pullToRefresh,
  replaceText,
  toggleSwitch,
  typeInto,
} from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

describe('date list', () => {
  test('sorts what is coming first and keeps past dates at the end', async () => {
    arrangeDatabase(({ important_dates }) => {
      important_dates.push(
        importantDateRow({ id: 'date-today', title: 'Primer viaje', date: '2024-12-24' }),
      );
    });
    const view = await renderScreen(DatesScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('invites to add the first date', async () => {
    arrangeDatabase((database) => {
      database.important_dates = [];
    });
    const view = await renderScreen(DatesScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure can be retried', async () => {
    failNext('important_dates');
    const view = await renderScreen(DatesScreen);
    expect(view.getByText('No se pudieron cargar las fechas')).toBeOnTheScreen();
    await press('Reintentar');
    expect(view.getByText('Aniversario')).toBeOnTheScreen();
  });

  test('pulling down asks for the dates again', async () => {
    await renderScreen(DatesScreen);
    await pullToRefresh();
    expect(recordedCalls()).toHaveLength(1);
  });

  test('opens a date', async () => {
    await renderScreen(DatesScreen);
    await press('Aniversario');
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/dates/[id]',
      params: { id: 'date-anniversary' },
    });
  });
});

describe('date form', () => {
  test('shows a saved date', async () => {
    const view = await renderScreen(DateScreen, { id: 'date-anniversary' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('shows when a date was deleted', async () => {
    const view = await renderScreen(DateScreen, { id: 'missing' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('important_dates');
    const view = await renderScreen(DateScreen, { id: 'date-anniversary' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('creates a yearly date by default', async () => {
    const view = await renderScreen(NewDateScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('Por ejemplo, Aniversario', ' Cumpleaños de Ana ');
    await press('Fecha');
    await pickDate(new Date(1997, 4, 9));
    await press('Guardar');
    expect(recordedCalls('important_dates.insert')).toMatchSnapshot();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('any day can be picked', async () => {
    await renderScreen(DateScreen, { id: 'date-anniversary' });
    await press('Fecha');
    expect(openPicker()).toMatchSnapshot();
  });

  test('saves a date that does not repeat', async () => {
    await renderScreen(DateScreen, { id: 'date-anniversary' });
    await toggleSwitch(0, false);
    await press('Guardar');
    expect(recordedCalls('important_dates.update')).toMatchSnapshot();
  });

  test('needs a name to save', async () => {
    await renderScreen(DateScreen, { id: 'date-anniversary' });
    await replaceText('Aniversario', '   ');
    await press('Guardar');
    expect(recordedCalls()).toEqual([]);
  });

  test('keeps the form open when saving fails', async () => {
    failNext('important_dates.update');
    const view = await renderScreen(DateScreen, { id: 'date-anniversary' });
    await press('Guardar');
    expect(view.outline()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });

  test('deletes a date only after confirming', async () => {
    await renderScreen(DateScreen, { id: 'date-anniversary' });
    await press('Eliminar fecha');
    expect(lastAlertText()).toMatchSnapshot();
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls('important_dates.delete')).toHaveLength(1);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('tells when a date could not be deleted', async () => {
    failNext('important_dates.delete');
    await renderScreen(DateScreen, { id: 'date-anniversary' });
    await press('Eliminar fecha');
    await pressAlertButton('Eliminar');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});
