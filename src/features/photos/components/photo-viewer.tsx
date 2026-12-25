import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/shared/theme';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { Notice } from '@/shared/ui/notice';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { TextArea } from '@/shared/ui/text-area';
import { formatChileDateTime } from '@/shared/utils/date';
import { withEditedMark } from '@/shared/utils/edited-mark';
import { failureMessage } from '@/shared/utils/failure-message';

import { captionPlaceholder, photoWording } from '../photo-wording';
import type { Photo } from '../types';
import { useCaptionEditor } from '../use-caption-editor';
import { PhotoActions } from './photo-actions';
import { PhotoFrame } from './photo-frame';
import { PhotoLightbox } from './photo-lightbox';

type PhotoViewerProps = {
  photo: Photo;
  authorName: string;
  footer?: ReactNode;
};

export function PhotoViewer({ photo, authorName, footer }: PhotoViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [shownIndex, setShownIndex] = useState(0);
  const shownImage = photo.images[shownIndex] ?? photo.images[0];
  const editor = useCaptionEditor(photo);

  function openImage(index: number) {
    setShownIndex(index);
    setIsFullscreen(true);
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <FormKeyboardAvoiding>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <PhotoFrame photo={photo} showsCaption={!editor.isEditing} onPressImage={openImage} />

          <View style={styles.meta}>
            <Text variant="caption" tone="muted">
              {photoWording(photo).shared} por {authorName}
            </Text>
            <Text variant="caption" tone="muted">
              {withEditedMark(formatChileDateTime(photo.created_at), photo)}
            </Text>
          </View>

          <PhotoActions photo={photo} editor={editor} />

          {editor.isEditing && (
            <View style={styles.editor}>
              <TextArea
                label="Descripción"
                placeholder={captionPlaceholder(photo.images.length)}
                maxLength={300}
                value={editor.draft}
                onChangeText={editor.change}
                autoFocus
              />
              {editor.saveFailed && (
                <Notice message={failureMessage('No se pudo guardar la descripción')} />
              )}
            </View>
          )}

          {footer && <View style={styles.footer}>{footer}</View>}
        </ScrollView>
      </FormKeyboardAvoiding>
      <PhotoLightbox
        uri={shownImage.url}
        cacheKey={shownImage.storage_path}
        visible={isFullscreen}
        onClose={() => setIsFullscreen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
  },
  meta: {
    gap: spacing.xxs,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
  },
  editor: {
    paddingHorizontal: SCREEN_PADDING,
    gap: spacing.sm,
  },
  footer: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
  },
});
