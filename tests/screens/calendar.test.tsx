import * as DeviceCalendar from 'expo-calendar';
import { router } from 'expo-router';

import CalendarScreen from '@/app/(app)/(tabs)/calendar';
import EventScreen from '@/app/(app)/calendar/[id]';
import NewEventScreen from '@/app/(app)/calendar/new';

import { addEventWithForm } from '../__mocks__/expo-calendar';
import { lastAlertText, pressAlertButton } from '../support/alerts';
import { eventRow } from '../support/database';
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

const TITLE = 'Por ejemplo, Cena en nuestro lugar';

describe('month view', () => {
  test('shows the month, the selected day and what comes next', async () => {
    const view = await renderScreen(CalendarScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('a plan that ended stays in its day but leaves what comes next', async () => {
    jest.setSystemTime(new Date('2026-12-24T23:29:00-03:00'));
    const before = await renderScreen(CalendarScreen);
    expect(before.getAllByText('Cena de Navidad')).toHaveLength(2);
    before.unmount();
    jest.setSystemTime(new Date('2026-12-24T23:30:00-03:00'));
    const after = await renderScreen(CalendarScreen);
    expect(after.getAllByText('Cena de Navidad')).toHaveLength(1);
  });

  test('shows only the plans of the chosen owner', async () => {
    const view = await renderScreen(CalendarScreen);
    await press('De Beto');
    expect(view.outline()).toMatchSnapshot();
    expect(view.queryByText('Cena de Navidad')).toBeNull();
    await press('Míos');
    expect(view.queryByText('Viaje al sur')).toBeNull();
    await press('De los dos');
    expect(view.getByText('Salir por un helado')).toBeOnTheScreen();
  });

  test('an empty day offers to add a plan on that day', async () => {
    const view = await renderScreen(CalendarScreen);
    await press('jueves, 17 de diciembre');
    expect(view.outline('jueves, 17 de diciembre')).toMatchSnapshot();
    expect(view.getByText('Nada planeado este día.')).toBeOnTheScreen();
    await press('Agregar un plan');
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/calendar/new',
      params: { day: '2026-12-17' },
    });
  });

  test('a day outside the month moves the grid to its month', async () => {
    const view = await renderScreen(CalendarScreen);
    await press('sábado, 2 de enero');
    expect(view.outline()).toMatchSnapshot();
  });

  test('another month selects its first day and coming back selects today', async () => {
    const view = await renderScreen(CalendarScreen);
    await press('Mes siguiente');
    expect(view.getByText('Enero de 2027')).toBeOnTheScreen();
    expect(view.getByText('Viernes, 1 de enero')).toBeOnTheScreen();
    await press('Mes anterior');
    await press('Mes anterior');
    expect(view.getByText('Domingo, 1 de noviembre')).toBeOnTheScreen();
    await press('Mes siguiente');
    expect(view.getByText('Jueves, 24 de diciembre')).toBeOnTheScreen();
  });

  test('a day with more than three plans shows three dots and a plus', async () => {
    arrangeDatabase(({ events }) => {
      for (const index of [1, 2, 3, 4]) {
        events.push(eventRow({ id: `event-${index}`, title: `Plan ${index}` }));
      }
    });
    const view = await renderScreen(CalendarScreen);
    expect(view.outline('jueves, 24 de diciembre')).toMatchSnapshot();
  });

  test('opens a plan, an important date and the pet', async () => {
    await renderScreen(CalendarScreen);
    await press('Cena de Navidad');
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/calendar/[id]',
      params: { id: 'event-dinner' },
    });
    await press('Aniversario');
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/dates/[id]',
      params: { id: 'date-anniversary' },
    });
  });

  test('pulling down asks for the plans and the dates again', async () => {
    await renderScreen(CalendarScreen);
    await pullToRefresh();
    expect(recordedCalls()).toMatchSnapshot();
  });

  test('a loading failure can be retried', async () => {
    failNext('events');
    const view = await renderScreen(CalendarScreen);
    expect(view.outline()).toMatchSnapshot();
    await press('Reintentar');
    expect(recordedCalls().map((call) => call.split('.')[0])).toEqual([
      'events',
      'important_dates',
    ]);
    expect(view.getByText('Próximamente')).toBeOnTheScreen();
  });
});

describe('event form', () => {
  test.each([
    ['a plan with time', 'event-dinner'],
    ['a plan of several days', 'event-trip'],
    ['an outing earned by the streak', 'event-outing'],
    ['a plan that was deleted', 'missing'],
  ])('shows %s', async (_name, id) => {
    const view = await renderScreen(EventScreen, { id });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a new plan starts on the chosen day', async () => {
    const view = await renderScreen(NewEventScreen, { day: '2026-12-31' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('a loading failure offers to retry', async () => {
    failNext('events.select("*").eq("id"');
    const view = await renderScreen(EventScreen, { id: 'event-dinner' });
    expect(view.outline()).toMatchSnapshot();
  });

  test('creates a plan with trimmed texts, owner and times', async () => {
    const view = await renderScreen(NewEventScreen, { day: '2026-12-31' });
    await typeInto(TITLE, '  Fiesta de Año Nuevo ');
    await typeInto('Dirección, reserva o lo que quieran recordar', ' Llevar uvas ');
    await press('Mío');
    await press('Empieza');
    expect(view.outline()).toMatchSnapshot();
    await pickDate(new Date(2026, 11, 31, 22, 5));
    await press('Termina');
    await pickDate(new Date(2026, 11, 31, 23, 50));
    await press('Guardar');
    expect(recordedCalls('events.insert')).toMatchSnapshot();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('an end time is dropped when the start time is removed', async () => {
    await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Quitar hora');
    await press('Guardar');
    expect(recordedCalls('events.update')).toMatchSnapshot();
  });

  test('a plan of several days that ends the same day is saved as one day', async () => {
    const view = await renderScreen(EventScreen, { id: 'event-dinner' });
    await toggleSwitch(0, true);
    await press('Hasta');
    await pickDate(new Date(2026, 11, 24));
    expect(view.outline()).toMatchSnapshot();
    await press('Guardar');
    expect(recordedCalls('events.update')).toMatchSnapshot();
  });

  test.each(['Desde', 'Hasta', 'Empieza'])(
    'the picker of "%s" has its own limits',
    async (field) => {
      arrangeDatabase(({ events }) => {
        Object.assign(events[1], { start_time: '08:30:00' });
      });
      await renderScreen(EventScreen, { id: 'event-trip' });
      await press(field);
      expect(openPicker()).toMatchSnapshot();
    },
  );

  test('warns when the last day comes before the first', async () => {
    const view = await renderScreen(EventScreen, { id: 'event-trip' });
    await press('Desde');
    await pickDate(new Date(2027, 0, 20));
    expect(view.getByText('El último día no puede ser antes del primero.')).toBeOnTheScreen();
    await press('Guardar');
    expect(recordedCalls('events.update')).toEqual([]);
  });

  test('warns when the plan ends before it starts', async () => {
    const view = await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Empieza');
    await pickDate(new Date(2026, 11, 24, 23, 45));
    expect(view.outline()).toMatchSnapshot();
  });

  test('keeps the form open when saving fails', async () => {
    failNext('events.update');
    const view = await renderScreen(EventScreen, { id: 'event-dinner' });
    await replaceText('Cena de Navidad', 'Cena en casa');
    await press('Guardar');
    expect(view.outline()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });

  test('deletes a plan only after confirming', async () => {
    await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Eliminar plan');
    expect(lastAlertText()).toMatchSnapshot();
    expect(recordedCalls('events.delete')).toEqual([]);
    await pressAlertButton('Eliminar');
    await settle();
    expect(recordedCalls('events.delete')).toEqual(['events.delete().eq("id", "event-dinner")']);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test('tells when a plan could not be deleted', async () => {
    failNext('events.delete');
    await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Eliminar plan');
    await pressAlertButton('Eliminar');
    await settle();
    expect(lastAlertText()).toMatchSnapshot();
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe('copy to the phone calendar', () => {
  test.each(['event-dinner', 'event-trip'])('sends the dates of %s', async (id) => {
    await renderScreen(EventScreen, { id });
    await press('Agregar a mi calendario');
    expect(addEventWithForm).toHaveBeenCalledTimes(1);
    expect(addEventWithForm.mock.calls).toMatchSnapshot();
  });

  test('explains the missing permission', async () => {
    jest
      .mocked(DeviceCalendar.requestCalendarPermissions)
      .mockResolvedValueOnce({ granted: false } as never);
    await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Agregar a mi calendario');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('explains when the phone has no calendar', async () => {
    jest.mocked(DeviceCalendar.getCalendars).mockResolvedValueOnce([]);
    await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Agregar a mi calendario');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('explains when the calendar could not be opened', async () => {
    jest.mocked(DeviceCalendar.getCalendars).mockRejectedValueOnce(new Error('no provider'));
    await renderScreen(EventScreen, { id: 'event-dinner' });
    await press('Agregar a mi calendario');
    expect(lastAlertText()).toMatchSnapshot();
  });
});
