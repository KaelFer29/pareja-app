import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { useSubmitOnce } from '@/shared/hooks/use-submit-once';
import type { LocalImage } from '@/shared/lib/image';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Notice } from '@/shared/ui/notice';
import { TextArea } from '@/shared/ui/text-area';
import { failureMessage } from '@/shared/utils/failure-message';

import { useUploadPhoto } from '../hooks';

const CAPTION_HEIGHT = 88;

type NewPhotoFormProps = {
  coupleId: string;
  image: LocalImage;
};

export function NewPhotoForm({ coupleId, image }: NewPhotoFormProps) {
  const [caption, setCaption] = useState('');
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const uploadPhoto = useUploadPhoto();
  const submitOnce = useSubmitOnce();

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  function share() {
    submitOnce((allowAgain) =>
      uploadPhoto.mutate(
        { coupleId, image, caption },
        { onSuccess: () => router.back(), onError: allowAgain },
      ),
    );
  }

  function keepCaptionVisible() {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  }

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.frame}>
        <Image
          source={{ uri: image.uri }}
          style={[
            styles.preview,
            keyboardOpen ? styles.previewCompact : null,
            { aspectRatio: image.width / image.height || 1 },
          ]}
          contentFit="cover"
        />
      </View>
      <TextArea
        label="Texto"
        placeholder="Cuéntale algo sobre esta foto (opcional)"
        maxLength={300}
        minHeight={CAPTION_HEIGHT}
        value={caption}
        onChangeText={setCaption}
        onFocus={keepCaptionVisible}
      />
      {uploadPhoto.isError && <Notice message={failureMessage('No se pudo subir la foto')} />}
      <Button title="Compartir" icon={Send} onPress={share} loading={uploadPhoto.isPending} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  frame: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  preview: {
    width: '100%',
    maxHeight: 420,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  previewCompact: {
    maxHeight: 160,
  },
});
