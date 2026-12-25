import { router } from 'expo-router';
import { Check, Download, Pencil, Trash2, X } from 'lucide-react-native';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { confirmDelete } from '@/shared/ui/confirm-delete';
import { IconButton } from '@/shared/ui/icon-button';
import { SCREEN_PADDING } from '@/shared/ui/screen';

import { useDeletePhoto } from '../hooks';
import { photoWording } from '../photo-wording';
import type { Photo } from '../types';
import type { CaptionEditor } from '../use-caption-editor';
import { usePhotoDownload } from '../use-photo-download';

type PhotoActionsProps = {
  photo: Photo;
  editor: CaptionEditor;
};

export function PhotoActions({ photo, editor }: PhotoActionsProps) {
  const deletePhoto = useDeletePhoto();
  const { isDownloading, download } = usePhotoDownload(photo.images);
  const { item, download: downloadLabel } = photoWording(photo);

  function askToDelete() {
    confirmDelete({
      item,
      remove: (callbacks) => deletePhoto.mutate(photo, callbacks),
      onDeleted: () => router.back(),
    });
  }

  return (
    <View style={styles.actions}>
      {editor.isEditing ? (
        <>
          <IconButton icon={X} accessibilityLabel="Cancelar edición" onPress={editor.close} />
          <ActionButton
            icon={Check}
            accessibilityLabel="Guardar descripción"
            onPress={editor.save}
            isBusy={editor.isSaving}
          />
        </>
      ) : (
        <ActionButton icon={Pencil} accessibilityLabel="Editar descripción" onPress={editor.open} />
      )}
      <ActionButton
        icon={Download}
        accessibilityLabel={downloadLabel}
        onPress={download}
        isBusy={isDownloading}
      />
      <ActionButton
        icon={Trash2}
        tone="danger"
        accessibilityLabel={`Eliminar ${item.noun}`}
        onPress={askToDelete}
        isBusy={deletePhoto.isPending}
      />
    </View>
  );
}

type ActionButtonProps = Omit<ComponentProps<typeof IconButton>, 'tone'> & {
  tone?: 'primary' | 'danger';
  isBusy?: boolean;
};

function ActionButton({ tone = 'primary', isBusy = false, ...button }: ActionButtonProps) {
  if (isBusy) return <ActivityIndicator color={colors[tone]} />;
  return <IconButton tone={tone} {...button} />;
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
});
