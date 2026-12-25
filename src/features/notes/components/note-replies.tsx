import { Send } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSubmitOnce } from '@/shared/hooks/use-submit-once';
import { spacing } from '@/shared/theme';
import { alertFailure } from '@/shared/ui/alert-failure';
import { Button } from '@/shared/ui/button';
import { Text } from '@/shared/ui/text';

import {
  useCreateNoteReply,
  useDeleteNoteReply,
  useNoteReplies,
  useUpdateNoteReply,
} from '../hooks';
import { ReplyCard } from './reply-card';
import { ReplyEditor } from './reply-editor';
import { ReplyField } from './reply-field';

type NoteRepliesProps = {
  coupleId: string;
  noteId: string;
  userId: string;
  partnerName: string;
};

export function NoteReplies({ coupleId, noteId, userId, partnerName }: NoteRepliesProps) {
  const replies = useNoteReplies(noteId);
  const updateReply = useUpdateNoteReply();
  const deleteReply = useDeleteNoteReply(noteId);
  const [editingId, setEditingId] = useState<string | null>(null);

  function save(id: string, content: string) {
    updateReply.mutate(
      { id, content },
      {
        onSuccess: () => setEditingId((openId) => (openId === id ? null : openId)),
        onError: () => alertFailure('No se pudo guardar la respuesta'),
      },
    );
  }

  return (
    <View style={styles.container}>
      <Text variant="heading">Respuestas</Text>
      {replies.data?.map((reply) =>
        reply.id === editingId ? (
          <ReplyEditor
            key={reply.id}
            reply={reply}
            isSaving={updateReply.isPending}
            onSave={(content) => save(reply.id, content)}
            onClose={() => setEditingId(null)}
          />
        ) : (
          <ReplyCard
            key={reply.id}
            reply={reply}
            authorName={reply.author_id === userId ? 'Tú' : partnerName}
            onEdit={() => setEditingId(reply.id)}
            onRemove={(callbacks) => deleteReply.mutate(reply.id, callbacks)}
          />
        ),
      )}
      <ReplyComposer coupleId={coupleId} noteId={noteId} />
    </View>
  );
}

function ReplyComposer({ coupleId, noteId }: { coupleId: string; noteId: string }) {
  const [draft, setDraft] = useState('');
  const createReply = useCreateNoteReply();
  const submitOnce = useSubmitOnce();

  function send() {
    submitOnce((allowAgain) =>
      createReply.mutate(
        { coupleId, noteId, content: draft },
        {
          onSuccess: () => setDraft(''),
          onError: () => alertFailure('No se pudo enviar la respuesta'),
          onSettled: allowAgain,
        },
      ),
    );
  }

  return (
    <>
      <ReplyField
        label="Tu respuesta"
        placeholder="Escribe una respuesta"
        value={draft}
        onChange={setDraft}
      />
      <Button
        title="Responder"
        icon={Send}
        onPress={send}
        loading={createReply.isPending}
        disabled={draft.trim() === ''}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
});
