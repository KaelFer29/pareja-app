import {
  createSessionFromUrl,
  isAuthCallbackUrl,
  isResetPasswordUrl,
} from '@/features/auth/session-from-url';

import { failNext, recordedCalls } from '../support/fake-supabase';

test.each([
  ['a confirmed email', 'pareja://auth?token_hash=hash&type=signup&code=ignored', 'auth.verifyOtp'],
  ['a code', 'pareja://auth?code=abc', 'auth.exchangeCode'],
  ['tokens after the #', 'pareja://auth#access_token=a&refresh_token=r', 'auth.setSession'],
])('opens a session from %s', async (_name, url, call) => {
  await expect(createSessionFromUrl(url)).resolves.toMatchObject({ access_token: 'access' });
  expect(recordedCalls('auth')).toEqual([expect.stringContaining(call)]);
});

test('an error in the link wins over its code', async () => {
  const url = 'pareja://auth?code=abc&error=access_denied&error_description=Link%20expired';
  await expect(createSessionFromUrl(url)).rejects.toThrow('Link expired');
  expect(recordedCalls('auth')).toEqual([]);
});

test('a link without credentials opens nothing', async () => {
  await expect(createSessionFromUrl('pareja://notes/1')).resolves.toBeNull();
  await expect(createSessionFromUrl('pareja://auth#access_token=a')).resolves.toBeNull();
});

test('passes on what the server answers', async () => {
  failNext('auth.exchangeCode', new Error('expired'));
  await expect(createSessionFromUrl('pareja://auth?code=abc')).rejects.toThrow('expired');
});

test('recognizes the links of the app', () => {
  expect(isAuthCallbackUrl('pareja://auth?code=abc')).toBe(true);
  expect(isAuthCallbackUrl('pareja://auth#access_token=a')).toBe(true);
  expect(isAuthCallbackUrl('pareja://notes/1')).toBe(false);
  expect(isAuthCallbackUrl('https://example.com?code=abc')).toBe(false);
  expect(isResetPasswordUrl('pareja://auth/reset-password')).toBe(true);
  expect(isResetPasswordUrl('pareja://auth?type=recovery&token_hash=x')).toBe(true);
  expect(isResetPasswordUrl('pareja://auth?type=signup')).toBe(false);
});
