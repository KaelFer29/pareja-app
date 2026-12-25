import { router } from 'expo-router';
import { Check, Trash2 } from 'lucide-react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { failureMessage } from '@/shared/utils/failure-message';
import { withArticle, type ItemName } from '@/shared/utils/item-name';

import { Button } from './button';
import { confirmDelete, type RemovalCallbacks } from './confirm-delete';
import { Notice } from './notice';
import { SCREEN_PADDING } from './screen';

type EditFormProps = PropsWithChildren<{
  item: ItemName;
  canSave: boolean;
  isSaving: boolean;
  saveFailed: boolean;
  onSave: () => void;
  onRemove?: (callbacks: RemovalCallbacks) => void;
  isRemoving: boolean;
  actions?: ReactNode;
}>;

export function EditForm({
  item,
  canSave,
  isSaving,
  saveFailed,
  onSave,
  onRemove,
  isRemoving,
  actions,
  children,
}: EditFormProps) {
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
      {saveFailed && <Notice message={failureMessage(`No se pudo guardar ${withArticle(item)}`)} />}
      <Button
        title="Guardar"
        icon={Check}
        onPress={onSave}
        loading={isSaving}
        disabled={!canSave}
      />
      {actions}
      {onRemove && (
        <Button
          title={`Eliminar ${item.noun}`}
          variant="danger"
          icon={Trash2}
          onPress={() => confirmDelete({ item, remove: onRemove, onDeleted: () => router.back() })}
          loading={isRemoving}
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
});
