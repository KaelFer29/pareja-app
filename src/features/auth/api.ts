import type { AuthChangeEvent, EmailOtpType, Session } from '@supabase/supabase-js';

import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import { AUTH_EMAIL_CONFIRMED_URL, AUTH_RESET_PASSWORD_URL } from './redirect';
import type {
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
  SignUpResult,
  UpdateEmailInput,
  UpdatePasswordInput,
} from './types';

export async function getSession() {
  const { session } = await unwrap(supabase.auth.getSession());
  return session;
}

export function subscribeToSession(
  onChange: (event: AuthChangeEvent, session: Session | null) => void,
) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => onChange(event, session));
  return () => data.subscription.unsubscribe();
}

export async function verifyEmailLink(tokenHash: string, type: EmailOtpType) {
  const { session } = await unwrap(supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  return session;
}

export async function exchangeCode(code: string) {
  const { session } = await unwrap(supabase.auth.exchangeCodeForSession(code));
  return session;
}

export async function restoreSession(accessToken: string, refreshToken: string) {
  const { session } = await unwrap(
    supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }),
  );
  return session;
}

export function signIn({ email, password }: SignInInput) {
  return unwrap(supabase.auth.signInWithPassword({ email, password }));
}

export async function signUp({ email, password, displayName }: SignUpInput): Promise<SignUpResult> {
  const { session } = await unwrap(
    supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    }),
  );
  return { needsEmailConfirmation: !session };
}

export function requestPasswordReset({ email }: ResetPasswordInput) {
  return unwrap(
    supabase.auth.resetPasswordForEmail(email, { redirectTo: AUTH_RESET_PASSWORD_URL }),
  );
}

export function updatePassword({ password }: UpdatePasswordInput) {
  return unwrap(supabase.auth.updateUser({ password }));
}

export function updateEmail({ email }: UpdateEmailInput) {
  return unwrap(supabase.auth.updateUser({ email }, { emailRedirectTo: AUTH_EMAIL_CONFIRMED_URL }));
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
