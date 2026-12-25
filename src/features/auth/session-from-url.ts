import * as Linking from 'expo-linking';
import type { EmailOtpType } from '@supabase/supabase-js';

import { exchangeCode, restoreSession, verifyEmailLink } from './api';

function collectParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const parsed = Linking.parse(url);

  if (parsed.queryParams) {
    for (const [key, value] of Object.entries(parsed.queryParams)) {
      if (typeof value === 'string') {
        params[key] = value;
      } else if (Array.isArray(value) && typeof value[0] === 'string') {
        params[key] = value[0];
      }
    }
  }

  const hashIndex = url.indexOf('#');
  if (hashIndex >= 0) {
    const hash = url.slice(hashIndex + 1);
    const search = new URLSearchParams(hash.startsWith('?') ? hash.slice(1) : hash);
    search.forEach((value, key) => {
      params[key] = value;
    });
  }

  return params;
}

export async function createSessionFromUrl(url: string) {
  const params = collectParams(url);
  if (params.error || params.error_code) {
    throw new Error(params.error_description || params.error || params.error_code);
  }

  if (params.token_hash && params.type) {
    return verifyEmailLink(params.token_hash, params.type as EmailOtpType);
  }

  if (params.code) {
    return exchangeCode(params.code);
  }

  if (params.access_token && params.refresh_token) {
    return restoreSession(params.access_token, params.refresh_token);
  }

  return null;
}

export function isAuthCallbackUrl(url: string) {
  if (!url.startsWith('pareja://')) return false;
  return (
    url.includes('access_token') ||
    url.includes('refresh_token') ||
    url.includes('code=') ||
    url.includes('token_hash=')
  );
}

export function isResetPasswordUrl(url: string) {
  return url.includes('auth/reset-password') || url.includes('type=recovery');
}
