import { router } from 'expo-router';

import PetScreen from '@/app/(app)/pet';

import { lastAlertText } from '../support/alerts';
import { MY_ID, petRow } from '../support/database';
import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import { openPicker, pickDate, press, replaceText, typeInto } from '../support/interactions';
import { renderScreen } from '../support/render-screen';

function arrangePet(changes: Parameters<typeof petRow>[0]) {
  arrangeDatabase((database) => {
    database.pets = [petRow(changes)];
    database.pet_outings = [];
  });
}

describe('pet screen', () => {
  test('shows the pet at Christmas with an outing to schedule', async () => {
    const view = await renderScreen(PetScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('shows a grown pet out of season that nobody cared for today', async () => {
    jest.setSystemTime(new Date('2026-08-20T15:00:00-04:00'));
    arrangePet({
      xp: 900,
      streak: 1,
      best_streak: 1,
      fullness: 20,
      last_care_on: '2026-08-19',
      last_action: 'play',
      last_actor: MY_ID,
      updated_at: '2026-08-20T18:00:00Z',
    });
    const view = await renderScreen(PetScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test('shows the baby asleep at Christmas night without a streak', async () => {
    jest.setSystemTime(new Date('2026-12-24T23:40:00-03:00'));
    arrangePet({
      xp: 0,
      streak: 4,
      last_care_on: '2026-12-20',
      last_action: null,
      last_actor: null,
      updated_at: '2026-12-25T01:00:00Z',
    });
    const view = await renderScreen(PetScreen);
    expect(view.outline()).toMatchSnapshot();
  });

  test.each([
    ['baby', 0, '2026-12-25T00:00:00-03:00', 'sleepy'],
    ['baby', 0, '2026-12-25T15:00:00-03:00', 'happy'],
    ['puppy', 300, '2026-12-28T15:00:00-03:00', 'happy'],
    ['adult', 700, '2026-12-31T21:00:00-03:00', 'happy'],
    ['adult', 700, '2026-12-31T23:59:00-03:00', 'sleepy'],
  ])('dresses the %s for New Year without the Christmas set', async (stage, xp, moment, mood) => {
    jest.setSystemTime(new Date(moment));
    arrangePet({ xp, updated_at: new Date(moment).toISOString() });
    const view = await renderScreen(PetScreen);
    const scene = view.outline('Hacerle mimos a Mili');
    expect(scene).toContain(`assets/pet/new-year/${stage}-${mood}.webp`);
    expect(scene).not.toContain('christmas');
  });

  test('shows the pet asleep out of season', async () => {
    jest.setSystemTime(new Date('2026-07-10T05:00:00-04:00'));
    arrangePet({ last_care_on: '2026-07-09', updated_at: '2026-07-10T08:00:00Z' });
    const view = await renderScreen(PetScreen);
    expect(view.outline('Hacerle mimos a Mili')).toMatchSnapshot();
  });

  test('a loading failure can be retried', async () => {
    failNext('pets');
    const view = await renderScreen(PetScreen);
    expect(view.outline()).toMatchSnapshot();
    await press('Reintentar');
    expect(view.getByText('Mili')).toBeOnTheScreen();
  });
});

describe('caring', () => {
  test.each(['Alimentar', 'Mimar', 'Jugar', 'Hacerle mimos a Mili'])(
    '%s sends the local day of the phone',
    async (action) => {
      jest.setSystemTime(new Date('2026-12-24T23:10:00-03:00'));
      await renderScreen(PetScreen);
      await press(action);
      expect(recordedCalls('rpc.care_for_pet')).toMatchSnapshot();
    },
  );

  test('tells when the pet could not be cared for', async () => {
    failNext('rpc.care_for_pet');
    await renderScreen(PetScreen);
    await press('Alimentar');
    expect(lastAlertText()).toMatchSnapshot();
  });

  test('a week of streak asks for a new outing', async () => {
    arrangePet({ streak: 7 });
    await renderScreen(PetScreen);
    await press('Alimentar');
    expect(recordedCalls('pet_outings')).toHaveLength(1);
  });
});

describe('name', () => {
  test('changes the name', async () => {
    const view = await renderScreen(PetScreen);
    await press('Cambiar nombre');
    expect(view.outline()).toMatchSnapshot();
    await replaceText('Mili', ' Canela ');
    await press('Guardar nombre');
    expect(recordedCalls('pets.update')).toMatchSnapshot();
    expect(view.getByText('Canela')).toBeOnTheScreen();
  });

  test('an empty name changes nothing', async () => {
    const view = await renderScreen(PetScreen);
    await press('Cambiar nombre');
    await replaceText('Mili', '  ');
    await press('Guardar nombre');
    expect(recordedCalls('pets.update')).toEqual([]);
    expect(view.getByText('Mili')).toBeOnTheScreen();
  });

  test('tells when the name could not be changed', async () => {
    failNext('pets.update');
    await renderScreen(PetScreen);
    await press('Cambiar nombre');
    await replaceText('Mili', 'Canela');
    await press('Guardar nombre');
    expect(lastAlertText()).toMatchSnapshot();
  });
});

describe('outing', () => {
  test('schedules one of the next days and opens the plan', async () => {
    const view = await renderScreen(PetScreen);
    await press('Mañana');
    expect(view.outline()).toMatchSnapshot();
    await press('Agendar');
    expect(recordedCalls('rpc.schedule_outing')).toMatchSnapshot();
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: '/calendar/[id]',
      params: { id: 'event-dinner' },
    });
    expect(view.queryByText('Agendar')).toBeNull();
  });

  test('schedules another day', async () => {
    const view = await renderScreen(PetScreen);
    await press('Otro día');
    await pickDate(new Date(2027, 0, 6));
    expect(view.getByText('Mié 6')).toBeOnTheScreen();
    await press('Agendar');
    expect(recordedCalls('rpc.schedule_outing')).toMatchSnapshot();
  });

  test('an outing cannot happen before the streak was reached', async () => {
    await renderScreen(PetScreen);
    await press('Otro día');
    expect(openPicker()).toMatchSnapshot();
  });

  test('dismisses the proposal', async () => {
    const view = await renderScreen(PetScreen);
    await press('Esta vez no');
    expect(recordedCalls('rpc.dismiss_outing')).toMatchSnapshot();
    expect(view.queryByText('Esta vez no')).toBeNull();
  });

  test('tells when the outing could not be saved', async () => {
    failNext('rpc.schedule_outing');
    const view = await renderScreen(PetScreen);
    await press('Hoy');
    await press('Agendar');
    expect(view.getByText(/No se pudo guardar la salida/)).toBeOnTheScreen();
  });
});

describe('adoption', () => {
  test('adopts with the trimmed name', async () => {
    arrangeDatabase((database) => {
      database.pets = [];
    });
    const view = await renderScreen(PetScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('Por ejemplo, Copito', ' Canela ');
    arrangeDatabase((database) => {
      database.pets = [petRow()];
    });
    await press('Adoptar');
    expect(recordedCalls('rpc.adopt_pet')).toMatchSnapshot();
    expect(view.getByText('Canela')).toBeOnTheScreen();
  });

  test('tells when the adoption failed', async () => {
    failNext('rpc.adopt_pet');
    arrangeDatabase((database) => {
      database.pets = [];
    });
    const view = await renderScreen(PetScreen);
    await typeInto('Por ejemplo, Copito', 'Canela');
    await press('Adoptar');
    expect(view.getByText(/No se pudo adoptar/)).toBeOnTheScreen();
  });
});
