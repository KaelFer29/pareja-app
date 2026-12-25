import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

export async function whenSignedIn<Data>(load: (userId: string) => Promise<Data>) {
  const { session } = await unwrap(supabase.auth.getSession());
  return session ? load(session.user.id) : null;
}
