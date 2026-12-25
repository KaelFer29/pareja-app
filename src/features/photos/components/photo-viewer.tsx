import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/shared/theme';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { Notice } from '@/shared/ui/notice';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { TextArea } from '@/shared/ui/text-area';
import { formatChileDateTime, wasEditedAfterCreate } from '@/shared/utils/date';
import { failureMessage } from '@/shared/utils/failure-message';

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
  const editor = useCaptionEditor(photo);
  const isEdited = wasEditedAfterCreate(photo.created_at, photo.updated_at);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <FormKeyboardAvoiding>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <PhotoFrame
            photo={photo}
            showsCaption={!editor.isEditing}
            onPress={() => setIsFullscreen(true)}
          />

          <View style={styles.meta}>
            <Text variant="caption" tone="muted">
              Compartida por {authorName}
            </Text>
            <Text variant="caption" tone="muted">
              {formatChileDateTime(photo.created_at)}
              {isEdited ? ' · editada' : ''}
            </Text>
          </View>

          <PhotoActions photo={photo} editor={editor} />

          {editor.isEditing && (
            <View style={styles.editor}>
              <TextArea
                label="Descripción"
                placeholder="Cuéntale algo sobre esta foto (opcional)"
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
        uri={photo.url}
        cacheKey={photo.storage_path}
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
