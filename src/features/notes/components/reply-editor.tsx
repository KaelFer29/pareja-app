import { X } from 'lucide-react-native';
import { useState } from 'react';

import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';

import type { NoteReply } from '../types';
import { ReplyBox } from './reply-box';
import { ReplyField } from './reply-field';

type ReplyEditorProps = {
  reply: NoteReply;
  isSaving: boolean;
  onSave: (content: string) => void;
  onClose: () => void;
};

export function ReplyEditor({ reply, isSaving, onSave, onClose }: ReplyEditorProps) {
  const [text, setText] = useState(reply.content);

  return (
    <ReplyBox
      actions={
        <>
          <IconButton icon={X} accessibilityLabel="Cancelar edición" onPress={onClose} />
          <Button
            title="Guardar"
            onPress={() => onSave(text)}
            loading={isSaving}
            disabled={text.trim() === ''}
          />
        </>
      }
    >
      <ReplyField value={text} onChange={setText} />
    </ReplyBox>
  );
}
