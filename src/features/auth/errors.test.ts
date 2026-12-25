import { AuthApiError } from '@supabase/supabase-js';

import { getAuthErrorMessage } from './errors';

const FALLBACK = 'Algo salió mal. Revisa tu conexión e inténtalo de nuevo.';

test('explains the failures it knows', () => {
  expect(getAuthErrorMessage(new AuthApiError('x', 400, 'invalid_credentials'))).toBe(
    'El correo o la contraseña no son correctos. Revísalos e inténtalo de nuevo.',
  );
  expect(getAuthErrorMessage(new AuthApiError('Auth session missing!', 400, undefined))).toBe(
    'Tu sesión de recuperación expiró. Pide un enlace nuevo e inténtalo de nuevo.',
  );
});

test('has an answer for everything else', () => {
  expect(getAuthErrorMessage(new AuthApiError('x', 500, 'unknown'))).toBe(FALLBACK);
  expect(getAuthErrorMessage(new Error('session'))).toBe(FALLBACK);
  expect(getAuthErrorMessage(null)).toBe(FALLBACK);
});
