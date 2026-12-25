import { X } from 'lucide-react-native';
import { useState } from 'react';

import { alertFailure } from '@/shared/ui/alert-failure';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';

import { useUpdateNoteReply } from '../hooks';
import type { NoteReply } from '../types';
import { ReplyBox } from './reply-box';
import { ReplyField } from './reply-field';

type ReplyEditorProps = {
  reply: NoteReply;
  onClose: () => void;
};

export function ReplyEditor({ reply, onClose }: ReplyEditorProps) {
  const [text, setText] = useState(reply.content);
  const updateReply = useUpdateNoteReply();

  function save() {
    updateReply.mutate(
      { id: reply.id, content: text },
      {
        onSuccess: onClose,
        onError: () => alertFailure('No se pudo guardar la respuesta'),
      },
    );
  }

  return (
    <ReplyBox
      actions={
        <>
          <IconButton icon={X} accessibilityLabel="Cancelar edición" onPress={onClose} />
          <Button
            title="Guardar"
            onPress={save}
            loading={updateReply.isPending}
            disabled={text.trim() === ''}
          />
        </>
      }
    >
      <ReplyField value={text} onChange={setText} />
    </ReplyBox>
  );
}
