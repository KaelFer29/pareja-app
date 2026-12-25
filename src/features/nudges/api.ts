import { subscribeToChanges } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { Nudge, SendNudgeInput } from './types';

export function sendNudge({ coupleId, kind }: SendNudgeInput) {
  return unwrap(supabase.from('nudges').insert({ couple_id: coupleId, kind }));
}

export function getLastReceivedNudge(coupleId: string, userId: string) {
  return unwrap(
    supabase
      .from('nudges')
      .select('*')
      .eq('couple_id', coupleId)
      .neq('sender_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  );
}

export function subscribeToNudges(
  coupleId: string,
  onInsert: (nudge: Nudge) => void,
  onSubscribed: () => void,
) {
  return subscribeToChanges<Nudge>({
    name: `nudges:${coupleId}`,
    changes: [{ table: 'nudges', event: 'INSERT', filter: `couple_id=eq.${coupleId}` }],
    onChange: onInsert,
    onReady: onSubscribed,
  });
}
