import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createItemKeys,
  useCoupleQuery,
  useItem,
  useRefreshingMutation,
  useRemoveItem,
  useSaveItem,
} from '@/shared/hooks/use-couple-items';

import {
  createNote,
  createNoteReply,
  deleteNote,
  deleteNoteReply,
  getNote,
  listNoteReplies,
  listNotes,
  reorderNotes,
  updateNote,
  updateNoteReply,
} from './api';
import type { Note, NoteReply } from './types';

const noteItemKeys = createItemKeys('notes');

export const noteKeys = {
  ...noteItemKeys,
  replies: (noteId: string) => [...noteItemKeys.all, 'replies', noteId] as const,
};

const listOf = (note: Note) => noteKeys.list(note.couple_id);
const repliesOf = (reply: NoteReply) => noteKeys.replies(reply.note_id);

export function useNotes(coupleId: string) {
  return useCoupleQuery(coupleId, noteKeys.list, listNotes);
}

export function useNote(id: string) {
  return useItem(id, noteKeys, getNote);
}

export function useCreateNote() {
  return useSaveItem(createNote, noteKeys, listOf);
}

export function useUpdateNote() {
  return useSaveItem(updateNote, noteKeys, listOf);
}

export function useDeleteNote() {
  return useRemoveItem(deleteNote, noteKeys);
}

function inOrder(notes: Note[], orderedIds: string[]) {
  const byId = new Map(notes.map((note) => [note.id, note]));
  return orderedIds.flatMap((id, index) => {
    const note = byId.get(id);
    return note ? [{ ...note, position: index + 1 }] : [];
  });
}

export function useReorderNotes(coupleId: string) {
  const queryClient = useQueryClient();
  const listKey = noteKeys.list(coupleId);

  return useMutation({
    mutationFn: (orderedIds: string[]) => reorderNotes(coupleId, orderedIds),
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<Note[]>(listKey);
      if (previous) queryClient.setQueryData(listKey, inOrder(previous, orderedIds));
      return { previous };
    },
    onError: (_error, _orderedIds, context) => {
      if (context?.previous) queryClient.setQueryData(listKey, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: listKey });
    },
  });
}

export function useNoteReplies(noteId: string) {
  return useQuery({
    queryKey: noteKeys.replies(noteId),
    queryFn: () => listNoteReplies(noteId),
  });
}

export function useCreateNoteReply() {
  return useRefreshingMutation(createNoteReply, repliesOf);
}

export function useUpdateNoteReply() {
  return useRefreshingMutation(updateNoteReply, repliesOf);
}

export function useDeleteNoteReply(noteId: string) {
  return useRefreshingMutation(deleteNoteReply, () => noteKeys.replies(noteId));
}
