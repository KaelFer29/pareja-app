import { Pencil, Trash2 } from 'lucide-react-native';

import { confirmDelete } from '@/shared/ui/confirm-delete';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';
import { formatChileDateTime } from '@/shared/utils/date';
import { withEditedMark } from '@/shared/utils/edited-mark';

import { useDeleteNoteReply } from '../hooks';
import type { NoteReply } from '../types';
import { ReplyBox } from './reply-box';

const BUTTON_SIZE = 34;

type ReplyCardProps = {
  reply: NoteReply;
  authorName: string;
  onEdit: () => void;
};

export function ReplyCard({ reply, authorName, onEdit }: ReplyCardProps) {
  const deleteReply = useDeleteNoteReply(reply.note_id);

  function askToDelete() {
    confirmDelete({
      item: { article: 'la', noun: 'respuesta' },
      message: 'La respuesta se eliminará para los dos.',
      remove: (callbacks) => deleteReply.mutate(reply.id, callbacks),
    });
  }

  return (
    <ReplyBox
      actions={
        <>
          <IconButton
            icon={Pencil}
            tone="primary"
            size={BUTTON_SIZE}
            accessibilityLabel="Editar respuesta"
            onPress={onEdit}
          />
          <IconButton
            icon={Trash2}
            tone="danger"
            size={BUTTON_SIZE}
            accessibilityLabel="Eliminar respuesta"
            onPress={askToDelete}
          />
        </>
      }
    >
      <Text>{reply.content}</Text>
      <Text variant="caption" tone="muted">
        {authorName} · {withEditedMark(formatChileDateTime(reply.created_at), reply)}
      </Text>
    </ReplyBox>
  );
}
