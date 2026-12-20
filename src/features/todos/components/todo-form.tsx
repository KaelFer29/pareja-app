import { router } from 'expo-router';
import { Check, Trash2, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { Notice } from '@/shared/ui/notice';
import { OwnerPicker } from '@/shared/ui/owner-picker';
import { SCREEN_PADDING } from '@/shared/ui/screen';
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
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();

  const isSaving = createTodo.isPending || updateTodo.isPending;
  const saveFailed = createTodo.isError || updateTodo.isError;
  const canSave = content.trim() !== '';

  function save() {
    const draft = { content, ownerId, dueOn };
    const onSuccess = () => router.back();
    if (todo) {
      updateTodo.mutate({ id: todo.id, ...draft }, { onSuccess });
    } else {
      createTodo.mutate({ coupleId, ...draft }, { onSuccess });
    }
  }

  function confirmDelete() {
    if (!todo) return;
    Alert.alert(
      'Eliminar pendiente',
      'El pendiente se eliminará para los dos. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () =>
            deleteTodo.mutate(todo.id, {
              onSuccess: () => router.back(),
              onError: () =>
                Alert.alert(
                  'No se pudo eliminar el pendiente',
                  'Revisa tu conexión e inténtalo de nuevo.',
                ),
            }),
        },
      ],
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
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

      {saveFailed && (
        <Notice message="No se pudo guardar el pendiente. Revisa tu conexión e inténtalo de nuevo." />
      )}

      <Button title="Guardar" icon={Check} onPress={save} loading={isSaving} disabled={!canSave} />
      {todo && (
        <Button
          title="Eliminar pendiente"
          variant="danger"
          icon={Trash2}
          onPress={confirmDelete}
          loading={deleteTodo.isPending}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  card: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
});
