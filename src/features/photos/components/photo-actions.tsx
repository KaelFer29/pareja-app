import { router } from 'expo-router';
import { Check, Download, Pencil, Trash2, X, type LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { confirmDelete } from '@/shared/ui/confirm-delete';
import { Icon } from '@/shared/ui/icon';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';

import { useDeletePhoto } from '../hooks';
import { photoWording } from '../photo-wording';
import type { Photo } from '../types';
import type { CaptionEditor } from '../use-caption-editor';
import { usePhotoDownload } from '../use-photo-download';

const ICON_SIZE = 21;
const MIN_TOUCH_HEIGHT = 48;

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
          <ActionButton
            icon={X}
            label="Cancelar"
            accessibilityLabel="Cancelar edición"
            onPress={editor.close}
          />
          <ActionButton
            icon={Check}
            label="Guardar"
            accessibilityLabel="Guardar descripción"
            onPress={editor.save}
            isBusy={editor.isSaving}
          />
        </>
      ) : (
        <ActionButton
          icon={Pencil}
          label="Editar"
          accessibilityLabel="Editar descripción"
          onPress={editor.open}
        />
      )}
      <ActionButton
        icon={Download}
        label="Descargar"
        accessibilityLabel={downloadLabel}
        onPress={download}
        isBusy={isDownloading}
      />
      <ActionButton
        icon={Trash2}
        label="Eliminar"
        color={colors.albumDanger}
        accessibilityLabel={`Eliminar ${item.noun}`}
        onPress={askToDelete}
        isBusy={deletePhoto.isPending}
      />
    </View>
  );
}

type ActionButtonProps = {
  icon: LucideIcon;
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  color?: string;
  isBusy?: boolean;
};

function ActionButton({
  icon,
  label,
  accessibilityLabel,
  onPress,
  color = colors.accent,
  isBusy = false,
}: ActionButtonProps) {
  if (isBusy) return <ActivityIndicator color={color} style={styles.action} />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}
    >
      <Icon icon={icon} size={ICON_SIZE} color={color} />
      <Text variant="badge" style={{ color }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
  },
  action: {
    flex: 1,
    minHeight: MIN_TOUCH_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
});
