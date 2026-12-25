import { router } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet } from 'react-native';

import { useSubmitOnce } from '@/shared/hooks/use-submit-once';
import type { LocalImage } from '@/shared/lib/image';
import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Notice } from '@/shared/ui/notice';
import { TextArea } from '@/shared/ui/text-area';
import { failureMessage } from '@/shared/utils/failure-message';

import { useSharePhotos } from '../hooks';
import { captionPlaceholder } from '../photo-wording';
import { NewPhotoPreview } from './new-photo-preview';

const CAPTION_HEIGHT = 88;

type NewPhotoFormProps = {
  coupleId: string;
  images: LocalImage[];
};

export function NewPhotoForm({ coupleId, images }: NewPhotoFormProps) {
  const [caption, setCaption] = useState('');
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const sharePhotos = useSharePhotos();
  const submitOnce = useSubmitOnce();
  const uploadFailure =
    images.length > 1 ? 'No se pudieron subir las fotos' : 'No se pudo subir la foto';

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
      sharePhotos.mutate(
        { coupleId, images, caption },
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
      <NewPhotoPreview images={images} isCompact={keyboardOpen} />
      <TextArea
        label="Texto"
        placeholder={captionPlaceholder(images.length)}
        maxLength={300}
        minHeight={CAPTION_HEIGHT}
        value={caption}
        onChangeText={setCaption}
        onFocus={keepCaptionVisible}
      />
      {sharePhotos.isError && <Notice message={failureMessage(uploadFailure)} />}
      <Button title="Compartir" icon={Send} onPress={share} loading={sharePhotos.isPending} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
});
