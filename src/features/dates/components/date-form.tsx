import { Repeat } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { useItemForm } from '@/shared/hooks/use-item-form';
import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { EditForm } from '@/shared/ui/edit-form';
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
  const { save, form } = useItemForm({
    coupleId,
    id: item?.id,
    create: useCreateImportantDate(),
    update: useUpdateImportantDate(),
    remove: useDeleteImportantDate(),
  });

  return (
    <EditForm
      {...form}
      item={{ article: 'la', noun: 'fecha' }}
      canSave={title.trim() !== '' && date !== null}
      onSave={() => date && save({ title, date, repeatsYearly })}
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
    </EditForm>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
