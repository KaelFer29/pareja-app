import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { PushPlatform } from './types';

export function registerPushToken(token: string, platform: PushPlatform) {
  return unwrap(supabase.rpc('register_push_token', { new_token: token, new_platform: platform }));
}

export function unregisterPushToken(token: string) {
  return unwrap(supabase.from('push_tokens').delete().eq('token', token));
}
