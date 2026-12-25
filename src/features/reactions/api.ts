import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { ReactionChange, ReactionTarget } from './types';

function targetColumn(target: ReactionTarget) {
  return target.kind === 'photo' ? 'photo_id' : 'note_id';
}

export function listReactions(target: ReactionTarget) {
  return unwrap(
    supabase.from('reactions').select('*').eq(targetColumn(target), target.id).order('created_at'),
  );
}

export function changeReaction({ target, emoji, current }: ReactionChange) {
  if (!current) {
    const columns = {
      couple_id: target.coupleId,
      photo_id: target.kind === 'photo' ? target.id : null,
      note_id: target.kind === 'note' ? target.id : null,
      emoji,
    };
    return unwrap(supabase.from('reactions').insert(columns));
  }

  if (current.emoji === emoji) {
    return unwrap(supabase.from('reactions').delete().eq('id', current.id));
  }

  return unwrap(supabase.from('reactions').update({ emoji }).eq('id', current.id));
}

export function subscribeToReactions(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('reactions', coupleId, ['reactions'], onChange);
}
