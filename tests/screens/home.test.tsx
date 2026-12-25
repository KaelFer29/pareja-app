import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import HomeScreen from '@/app/(app)/(tabs)/index';

import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import { press, pullToRefresh, typeInto } from '../support/interactions';
import { renderScreen, settle } from '../support/render-screen';

test('shows the couple, the pet and what comes next', async () => {
  const view = await renderScreen(HomeScreen);
  expect(view.outline()).toMatchSnapshot();
});

test('shows a couple that just started', async () => {
  arrangeDatabase((database) => {
    const [ana, beto] = database.profiles;
    Object.assign(ana, { display_name: '', mood_emoji: null, mood_text: null });
    Object.assign(beto, { display_name: '', mood_emoji: null });
    Object.assign(database.couples[0], { started_on: null });
    database.events = [];
    database.important_dates = [];
    database.pets = [];
    database.pet_outings = [];
    database.nudges = [];
  });
  const view = await renderScreen(HomeScreen);
  expect(view.outline()).toMatchSnapshot();
  await press('Adoptar');
  await press('Agregar un plan');
  await press('Ver calendario');
  await press('Ajustes');
  expect(jest.mocked(router.push).mock.calls).toMatchSnapshot();
});

test('the pet birthday shows among the next plans', async () => {
  jest.setSystemTime(new Date('2027-10-01T12:00:00-03:00'));
  const view = await renderScreen(HomeScreen);
  expect(view.getByText('Cumpleaños de Mili')).toBeOnTheScreen();
});

test('a plan of today leaves the next plans when it ends', async () => {
  jest.setSystemTime(new Date('2026-12-24T23:30:00-03:00'));
  const view = await renderScreen(HomeScreen);
  expect(view.queryByText('Cena de Navidad')).toBeNull();
  expect(view.getByText('Salir por un helado')).toBeOnTheScreen();
});

test('pulling down asks for plans, dates and my profile again', async () => {
  await renderScreen(HomeScreen);
  await pullToRefresh();
  expect(recordedCalls()).toMatchSnapshot();
});

describe('mood', () => {
  test('saves a suggestion and closes', async () => {
    const view = await renderScreen(HomeScreen);
    await press('Elegir cómo te sientes');
    expect(view.outline()).toMatchSnapshot();
    await press('En calma');
    expect(recordedCalls('profiles.update')).toMatchSnapshot();
    expect(view.queryByText('¿Cómo te sientes?')).toBeNull();
  });

  test('saves my own emoji and words', async () => {
    await renderScreen(HomeScreen);
    await press('Elegir cómo te sientes');
    await typeInto('Elige un emoji', '😊🎄');
    await typeInto('En pocas palabras', 'Esperando la Navidad');
    fireEvent.press(screen.getByText('Guardar'));
    await settle();
    expect(recordedCalls('profiles.update')).toMatchSnapshot();
  });

  test('removes the mood', async () => {
    await renderScreen(HomeScreen);
    await press('Elegir cómo te sientes');
    await press('Quitar estado');
    expect(recordedCalls('profiles.update')).toMatchSnapshot();
  });

  test('stays open when the mood could not be saved', async () => {
    failNext('profiles.update');
    const view = await renderScreen(HomeScreen);
    await press('Elegir cómo te sientes');
    await press('En calma');
    expect(view.getByText(/No se pudo guardar tu estado/)).toBeOnTheScreen();
  });
});

describe('nudge', () => {
  test('sends one and says so for a moment', async () => {
    const view = await renderScreen(HomeScreen);
    await press('Enviar Te extraño');
    expect(recordedCalls('nudges.insert')).toMatchSnapshot();
    expect(view.getByText(/Enviaste/)).toBeOnTheScreen();
  });

  test('tells when it could not be sent', async () => {
    failNext('nudges.insert');
    const view = await renderScreen(HomeScreen);
    await press('Enviar Te extraño');
    expect(view.getByText(/No se pudo enviar el toque/)).toBeOnTheScreen();
  });
});

test('saves the day the couple started from the card', async () => {
  arrangeDatabase(({ couples }) => {
    Object.assign(couples[0], { started_on: null });
  });
  const view = await renderScreen(HomeScreen);
  fireEvent.press(view.getByLabelText('Elige la fecha'));
  await settle();
  await act(async () => {
    fireEvent(view.getByTestId('date-time-picker'), 'valueChange', {}, new Date(2025, 1, 14));
  });
  await settle();
  expect(recordedCalls('couples.update')).toMatchSnapshot();
});
