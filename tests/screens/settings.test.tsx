import { fireEvent } from '@testing-library/react-native';
import { AuthApiError } from '@supabase/supabase-js';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

import SettingsScreen from '@/app/(app)/settings';
import { usePushRegistration } from '@/features/notifications/hooks';

import { lastAlertText, pressAlertButton } from '../support/alerts';
import { MY_ID } from '../support/database';
import { arrangeDatabase, failNext, recordedCalls } from '../support/fake-supabase';
import {
  openPicker,
  pickDate,
  press,
  replaceText,
  toggleSwitch,
  typeInto,
} from '../support/interactions';
import { renderElement, renderScreen, settle } from '../support/render-screen';

const PASSWORD = 'Al menos 6 caracteres';
const CONFIRMATION = 'Repite la contraseña';

test('shows my profile, my partner and every option', async () => {
  const view = await renderScreen(SettingsScreen);
  expect(view.outline()).toMatchSnapshot();
});

test('opens the dates and the pet', async () => {
  await renderScreen(SettingsScreen);
  await press('Fechas importantes');
  await press('Cuídenla entre los dos');
  expect(jest.mocked(router.push).mock.calls).toEqual([['/dates'], ['/pet']]);
});

describe('profile', () => {
  test('saves my trimmed name', async () => {
    const view = await renderScreen(SettingsScreen);
    expect(view.queryByText('Guardar nombre')).toBeNull();
    await replaceText('Ana', ' Anita ');
    await press('Guardar nombre');
    expect(recordedCalls('profiles.update')).toMatchSnapshot();
  });

  test('tells when my name could not be saved', async () => {
    failNext('profiles.update');
    const view = await renderScreen(SettingsScreen);
    await replaceText('Ana', 'Anita');
    await press('Guardar nombre');
    expect(view.getByText(/No se pudo guardar tu nombre/)).toBeOnTheScreen();
  });

  test('uploads a square picture', async () => {
    await renderScreen(SettingsScreen);
    await press('Agregar foto de perfil');
    await pressAlertButton('Elegir de la galería');
    await settle();
    expect(recordedCalls()).toMatchSnapshot();
  });

  test('replaces the previous picture and removes its file', async () => {
    arrangeDatabase(({ profiles }) => {
      Object.assign(profiles[0], { avatar_path: 'user-ana/old.jpg' });
    });
    const view = await renderScreen(SettingsScreen);
    await press('Ver tu foto de perfil');
    expect(view.outline('Cerrar foto')).toMatchSnapshot();
    await press('Cerrar');
    await press('Cambiar foto');
    await pressAlertButton('Tomar foto');
    await settle();
    expect(recordedCalls()).toMatchSnapshot();
  });

  test('removes the new file when the picture could not be saved', async () => {
    failNext('profiles.update');
    await renderScreen(SettingsScreen);
    await press('Cambiar foto');
    await pressAlertButton('Elegir de la galería');
    await settle();
    expect(recordedCalls('storage.avatars.remove')).toMatchSnapshot();
    expect(lastAlertText()).toMatchSnapshot();
  });
});

describe('couple', () => {
  test('changes the day we started', async () => {
    await renderScreen(SettingsScreen);
    await press('Juntos desde');
    await pickDate(new Date(2025, 1, 20));
    expect(recordedCalls('couples.update')).toMatchSnapshot();
  });

  test('the first day cannot be in the future', async () => {
    await renderScreen(SettingsScreen);
    await press('Juntos desde');
    expect(openPicker()).toMatchSnapshot();
  });

  test('tells when the day could not be saved', async () => {
    failNext('couples.update');
    const view = await renderScreen(SettingsScreen);
    await press('Juntos desde');
    await pickDate(new Date(2025, 1, 20));
    expect(view.getByText(/No se pudo guardar la fecha/)).toBeOnTheScreen();
  });

  test('changes my color and refreshes the couple', async () => {
    const view = await renderScreen(SettingsScreen);
    await press('Lila');
    expect(recordedCalls()).toMatchSnapshot();
    expect(view.getByLabelText('Salvia, de Beto').props.accessibilityState.disabled).toBe(true);
  });

  test('goes back to the previous color when it could not be saved', async () => {
    failNext('profiles.update');
    const view = await renderScreen(SettingsScreen);
    await press('Lila');
    expect(view.getByText(/No se pudo guardar tu color/)).toBeOnTheScreen();
    expect(view.getByLabelText('Café').props.accessibilityState.selected).toBe(true);
  });
});

describe('storage', () => {
  test('warns when the space is almost over', async () => {
    arrangeDatabase((database) => {
      database.storage_usage = [{ bytes: 900 * 1024 * 1024 }];
    });
    const view = await renderScreen(SettingsScreen);
    expect(view.getByText(/Se están acercando al límite gratis/)).toBeOnTheScreen();
    expect(view.getByText('900 MB de 1.00 GB')).toBeOnTheScreen();
  });

  test('tells when the space could not be measured', async () => {
    failNext('rpc.storage_usage');
    const view = await renderScreen(SettingsScreen);
    expect(view.getByText('No se pudo calcular el uso')).toBeOnTheScreen();
  });
});

describe('notifications', () => {
  test('turns off one kind and keeps the others', async () => {
    await renderScreen(SettingsScreen);
    await toggleSwitch(1, false);
    expect(recordedCalls('profiles.update')).toMatchSnapshot();
  });

  test('tells when the preferences could not be saved', async () => {
    failNext('profiles.update');
    const view = await renderScreen(SettingsScreen);
    await toggleSwitch(1, false);
    expect(view.getByText(/No se pudieron guardar las preferencias/)).toBeOnTheScreen();
  });

  test('offers the system settings when the phone has them off', async () => {
    jest
      .mocked(Notifications.getPermissionsAsync)
      .mockResolvedValueOnce({ granted: false } as never);
    const view = await renderScreen(SettingsScreen);
    expect(view.getByText('Abrir ajustes del sistema')).toBeOnTheScreen();
  });
});

describe('account', () => {
  test('changes the email', async () => {
    const view = await renderScreen(SettingsScreen);
    await replaceText('ana@example.com', ' nueva@example.com ');
    await press('Actualizar correo');
    expect(recordedCalls('auth')).toMatchSnapshot();
    expect(view.getByText(/Revisa el correo nuevo y confirma el cambio/)).toBeOnTheScreen();
  });

  test('changes the password and clears both fields', async () => {
    const view = await renderScreen(SettingsScreen);
    await typeInto(PASSWORD, 'secreta1');
    await typeInto(CONFIRMATION, 'secreta');
    expect(view.getByText('Las contraseñas no coinciden.')).toBeOnTheScreen();
    await typeInto(CONFIRMATION, 'secreta1');
    await press('Actualizar contraseña');
    expect(recordedCalls('auth')).toMatchSnapshot();
    expect(view.getByPlaceholderText(PASSWORD).props.value).toBe('');
    expect(view.getByText('Tu contraseña quedó actualizada.')).toBeOnTheScreen();
  });

  test('explains why the password was not accepted', async () => {
    failNext('auth.updateUser', new AuthApiError('same password', 422, 'same_password'));
    const view = await renderScreen(SettingsScreen);
    await typeInto(PASSWORD, 'secreta1');
    await typeInto(CONFIRMATION, 'secreta1');
    await press('Actualizar contraseña');
    expect(view.getByText('La nueva contraseña debe ser distinta a la actual.')).toBeOnTheScreen();
  });

  test('forgets this phone before signing out', async () => {
    function RegisteredSettings() {
      usePushRegistration(MY_ID);
      return <SettingsScreen />;
    }
    const view = await renderElement(<RegisteredSettings />);
    fireEvent.press(view.getByText('Cerrar sesión'));
    await settle();
    expect(recordedCalls()).toMatchSnapshot();
  });
});
