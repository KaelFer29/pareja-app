import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { NewNoteInput, NewNoteReplyInput, NoteChanges, NoteReplyChanges } from './types';

export function listNotes(coupleId: string) {
  return unwrap(
    supabase
      .from('notes')
      .select('*')
      .eq('couple_id', coupleId)
      .order('pinned', { ascending: false })
      .order('position', { ascending: true })
      .order('updated_at', { ascending: false }),
  );
}

export function getNote(id: string) {
  return unwrap(supabase.from('notes').select('*').eq('id', id).maybeSingle());
}

export function createNote({ coupleId, title, content, color }: NewNoteInput) {
  const columns = { couple_id: coupleId, title: title.trim(), content: content.trim(), color };
  return unwrap(supabase.from('notes').insert(columns).select().single());
}

export function updateNote({ id, title, content, color, pinned }: NoteChanges) {
  const columns = { title: title?.trim(), content: content?.trim(), color, pinned };
  return unwrap(supabase.from('notes').update(columns).eq('id', id).select().single());
}

export function deleteNote(id: string) {
  return unwrap(supabase.from('notes').delete().eq('id', id));
}

export function reorderNotes(coupleId: string, orderedIds: string[]) {
  return unwrap(
    supabase.rpc('reorder_notes', { target_couple_id: coupleId, ordered_ids: orderedIds }),
  );
}

export function listNoteReplies(noteId: string) {
  return unwrap(
    supabase
      .from('note_replies')
      .select('*')
      .eq('note_id', noteId)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true }),
  );
}

export function createNoteReply({ coupleId, noteId, content }: NewNoteReplyInput) {
  const columns = { couple_id: coupleId, note_id: noteId, content: content.trim() };
  return unwrap(supabase.from('note_replies').insert(columns).select().single());
}

export function updateNoteReply({ id, content }: NoteReplyChanges) {
  const columns = { content: content.trim() };
  return unwrap(supabase.from('note_replies').update(columns).eq('id', id).select().single());
}

export function deleteNoteReply(id: string) {
  return unwrap(supabase.from('note_replies').delete().eq('id', id));
}

export function subscribeToNotes(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('notes', coupleId, ['notes', 'note_replies'], onChange);
}
