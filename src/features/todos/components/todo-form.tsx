import { X } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSaveDraft } from '@/shared/hooks/use-save-draft';
import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { EditForm } from '@/shared/ui/edit-form';
import { OwnerPicker } from '@/shared/ui/owner-picker';
import { Text } from '@/shared/ui/text';
import { TextField } from '@/shared/ui/text-field';
import type { CouplePeople } from '@/shared/utils/couple-people';

import { useCreateTodo, useDeleteTodo, useUpdateTodo } from '../hooks';
import type { Todo } from '../types';

const TODO_MAX_LENGTH = 200;

type TodoFormProps = {
  coupleId: string;
  people: CouplePeople;
  todo?: Todo;
};

export function TodoForm({ coupleId, people, todo }: TodoFormProps) {
  const [content, setContent] = useState(todo?.content ?? '');
  const [ownerId, setOwnerId] = useState<string | null>(todo?.owner_id ?? null);
  const [dueOn, setDueOn] = useState<string | null>(todo?.due_on ?? null);
  const deleteTodo = useDeleteTodo();
  const { save, isSaving, saveFailed } = useSaveDraft({
    coupleId,
    id: todo?.id,
    create: useCreateTodo(),
    update: useUpdateTodo(),
  });

  return (
    <EditForm
      item={{ article: 'el', noun: 'pendiente' }}
      canSave={content.trim() !== ''}
      isSaving={isSaving}
      saveFailed={saveFailed}
      onSave={() => save({ content, ownerId, dueOn })}
      onRemove={todo && ((callbacks) => deleteTodo.mutate(todo.id, callbacks))}
      isRemoving={deleteTodo.isPending}
    >
      <Card style={styles.card}>
        <View style={styles.field}>
          <TextField
            label="Pendiente"
            placeholder="Por ejemplo, Pagar la cuenta de la luz"
            maxLength={TODO_MAX_LENGTH}
            multiline
            submitBehavior="blurAndSubmit"
            value={content}
            onChangeText={(text) => setContent(text.replace(/\n/g, ' '))}
            autoFocus={!todo}
          />
          <Text variant="micro" tone="muted" align="right">
            {content.length}/{TODO_MAX_LENGTH}
          </Text>
        </View>
        <OwnerPicker people={people} value={ownerId} onChange={setOwnerId} />
        <View style={styles.field}>
          <DateField
            label="Para cuándo (opcional)"
            value={dueOn}
            onChange={setDueOn}
            placeholder="Sin fecha"
          />
          {dueOn && (
            <Button
              title="Quitar fecha"
              variant="ghost"
              size="sm"
              icon={X}
              onPress={() => setDueOn(null)}
            />
          )}
        </View>
      </Card>
    </EditForm>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
});
