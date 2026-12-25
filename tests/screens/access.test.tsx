import { AuthApiError } from '@supabase/supabase-js';
import { router } from 'expo-router';
import { Share } from 'react-native';

import ForgotPasswordScreen from '@/app/(auth)/forgot-password';
import SignInScreen from '@/app/(auth)/sign-in';
import SignUpScreen from '@/app/(auth)/sign-up';
import OnboardingScreen from '@/app/(onboarding)/index';
import JoinScreen from '@/app/(onboarding)/join';
import ResetPasswordScreen from '@/app/auth/reset-password';

import { arrangeDatabase, failNext, recordedCalls, signedOut } from '../support/fake-supabase';
import { press, typeInto } from '../support/interactions';
import { renderScreen } from '../support/render-screen';

const EMAIL = 'tu@correo.com';

function withoutCouple() {
  arrangeDatabase((database) => {
    database.couples = [];
  });
}

describe('sign in', () => {
  test('sends the trimmed email', async () => {
    signedOut();
    const view = await renderScreen(SignInScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto(EMAIL, ' ana@example.com ');
    await typeInto('Tu contraseña', 'secreta');
    await press('Entrar');
    expect(recordedCalls('auth')).toMatchSnapshot();
  });

  test('explains wrong credentials', async () => {
    signedOut();
    failNext('auth.signIn', new AuthApiError('invalid', 400, 'invalid_credentials'));
    const view = await renderScreen(SignInScreen);
    await typeInto(EMAIL, 'ana@example.com');
    await typeInto('Tu contraseña', 'otra');
    await press('Entrar');
    expect(view.outline()).toMatchSnapshot();
  });
});

describe('sign up', () => {
  test('asks to confirm the email', async () => {
    signedOut();
    const view = await renderScreen(SignUpScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('Como te llama tu pareja', ' Ana ');
    await typeInto(EMAIL, 'ana@example.com');
    await typeInto('Mínimo 6 caracteres', 'secreta');
    await press('Crear cuenta');
    expect(recordedCalls('auth')).toMatchSnapshot();
    expect(view.outline()).toMatchSnapshot();
  });
});

describe('password recovery', () => {
  test('sends the link', async () => {
    signedOut();
    const view = await renderScreen(ForgotPasswordScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto(EMAIL, 'ana@example.com');
    await press('Enviar enlace');
    expect(recordedCalls('auth')).toMatchSnapshot();
    expect(view.outline()).toMatchSnapshot();
  });

  test('saves the new password and opens the home', async () => {
    const view = await renderScreen(ResetPasswordScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('Al menos 6 caracteres', 'secreta1');
    await typeInto('Repite la contraseña', 'secreta1');
    await press('Guardar contraseña');
    expect(recordedCalls('auth')).toMatchSnapshot();
    expect(router.replace).toHaveBeenLastCalledWith('/');
  });

  test('explains a link that is no longer valid', async () => {
    signedOut();
    const view = await renderScreen(ResetPasswordScreen);
    expect(view.outline()).toMatchSnapshot();
  });
});

describe('linking the couple', () => {
  test('creates the couple or goes to write a code', async () => {
    withoutCouple();
    const view = await renderScreen(OnboardingScreen);
    expect(view.outline()).toMatchSnapshot();
    await press('Tengo un código');
    expect(router.push).toHaveBeenLastCalledWith('/join');
    await press('Crear pareja');
    expect(recordedCalls('rpc')).toMatchSnapshot();
  });

  test('shows the code to share while my partner arrives', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    const view = await renderScreen(OnboardingScreen);
    expect(view.outline()).toMatchSnapshot();
    await press('Compartir código');
    expect(share.mock.calls).toMatchSnapshot();
    share.mockRestore();
  });

  test('a loading failure can be retried', async () => {
    failNext('couples');
    const view = await renderScreen(OnboardingScreen);
    expect(view.outline()).toMatchSnapshot();
    await press('Reintentar');
    expect(view.getByText('Compartir código')).toBeOnTheScreen();
  });

  test('joins with a complete code in capital letters', async () => {
    withoutCouple();
    const view = await renderScreen(JoinScreen);
    expect(view.outline()).toMatchSnapshot();
    await typeInto('ABC123', 'abc23');
    await press('Unirme');
    expect(recordedCalls('rpc')).toEqual([]);
    await typeInto('ABC123', 'abc234');
    await press('Unirme');
    expect(recordedCalls('rpc')).toMatchSnapshot();
  });

  test.each(['invalid_code', 'couple_full', 'already_in_couple', 'anything else'])(
    'explains the failure %s',
    async (message) => {
      withoutCouple();
      failNext('rpc.join_couple', new Error(message));
      const view = await renderScreen(JoinScreen);
      await typeInto('ABC123', 'ABC234');
      await press('Unirme');
      expect(view.outline()).toMatchSnapshot();
    },
  );
});
