import { router } from 'expo-router';
import { Check, Repeat, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { Notice } from '@/shared/ui/notice';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { TextField } from '@/shared/ui/text-field';
import { ToggleRow } from '@/shared/ui/toggle-row';

import { useCreateImportantDate, useDeleteImportantDate, useUpdateImportantDate } from '../hooks';
import type { ImportantDate } from '../types';

type DateFormProps = {
  coupleId: string;
  item?: ImportantDate;
};

export function DateForm({ coupleId, item }: DateFormProps) {
  const [title, setTitle] = useState(item?.title ?? '');
  const [date, setDate] = useState<string | null>(item?.date ?? null);
  const [repeatsYearly, setRepeatsYearly] = useState(item?.repeats_yearly ?? true);
  const createDate = useCreateImportantDate();
  const updateDate = useUpdateImportantDate();
  const deleteDate = useDeleteImportantDate();

  const isSaving = createDate.isPending || updateDate.isPending;
  const saveFailed = createDate.isError || updateDate.isError;
  const canSave = title.trim() !== '' && date !== null;

  function save() {
    if (!date) return;
    const draft = { title, date, repeatsYearly };
    const onSuccess = () => router.back();
    if (item) {
      updateDate.mutate({ id: item.id, ...draft }, { onSuccess });
    } else {
      createDate.mutate({ coupleId, ...draft }, { onSuccess });
    }
  }

  function confirmDelete() {
    if (!item) return;
    Alert.alert('Eliminar fecha', 'La fecha se eliminará para los dos. No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          deleteDate.mutate(item.id, {
            onSuccess: () => router.back(),
            onError: () =>
              Alert.alert(
                'No se pudo eliminar la fecha',
                'Revisa tu conexión e inténtalo de nuevo.',
              ),
          }),
      },
    ]);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.card}>
        <TextField
          label="Nombre"
          placeholder="Por ejemplo, Aniversario"
          maxLength={60}
          value={title}
          onChangeText={setTitle}
          autoFocus={!item}
        />
        <DateField label="Fecha" value={date} onChange={setDate} placeholder="Elige la fecha" />
        <ToggleRow
          icon={Repeat}
          title="Se repite cada año"
          description="Ideal para cumpleaños y aniversarios."
          value={repeatsYearly}
          onChange={setRepeatsYearly}
        />
      </Card>
      {saveFailed && (
        <Notice message="No se pudo guardar la fecha. Revisa tu conexión e inténtalo de nuevo." />
      )}
      <Button title="Guardar" icon={Check} onPress={save} loading={isSaving} disabled={!canSave} />
      {item && (
        <Button
          title="Eliminar fecha"
          variant="danger"
          icon={Trash2}
          onPress={confirmDelete}
          loading={deleteDate.isPending}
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
});
