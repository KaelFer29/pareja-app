import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/shared/theme';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { Notice } from '@/shared/ui/notice';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { TextArea } from '@/shared/ui/text-area';
import { failureMessage } from '@/shared/utils/failure-message';
import type { Tape } from '@/shared/utils/person-tape';

import { captionPlaceholder, pastedBy } from '../photo-wording';
import type { Photo } from '../types';
import { useCaptionEditor } from '../use-caption-editor';
import { PhotoActions } from './photo-actions';
import { PhotoFrame } from './photo-frame';
import { PhotoLightbox } from './photo-lightbox';

type PhotoViewerProps = {
  photo: Photo;
  author: { name: string; isMe: boolean };
  tape: Tape;
  stickers?: ReactNode;
  footer?: ReactNode;
};

export function PhotoViewer({ photo, author, tape, stickers, footer }: PhotoViewerProps) {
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
          <PhotoFrame
            photo={photo}
            tape={tape}
            stickers={stickers}
            showsCaption={!editor.isEditing}
            onPressImage={openImage}
          />

          <Text variant="caption" tone="accent" align="center" style={styles.meta}>
            {pastedBy(photo, author)}
          </Text>

          {!editor.isEditing && <View style={styles.footer}>{footer}</View>}

          <View style={!editor.isEditing && styles.bottom}>
            <PhotoActions photo={photo} editor={editor} />
          </View>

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
    backgroundColor: colors.albumPage,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
  },
  meta: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.lg,
  },
  bottom: {
    marginTop: 'auto',
  },
  editor: {
    marginHorizontal: SCREEN_PADDING,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    gap: spacing.sm,
  },
  footer: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
  },
});
