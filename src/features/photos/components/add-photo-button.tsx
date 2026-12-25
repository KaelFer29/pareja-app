import { router } from 'expo-router';

import { Fab } from '@/shared/ui/fab';
import { requestImages } from '@/shared/ui/request-image';

import { MAX_COLLAGE_PHOTOS } from '../collage';
import { setPendingPhotos } from '../pending-photos';

export function AddPhotoButton() {
  async function addPhoto() {
    const images = await requestImages({
      title: 'Agregar foto',
      message: `Elige hasta ${MAX_COLLAGE_PHOTOS} de la galería para armar un collage.`,
      limit: MAX_COLLAGE_PHOTOS,
    });
    if (images.length === 0) return;

    setPendingPhotos(images);
    router.push('/photos/new');
  }

  return <Fab accessibilityLabel="Agregar foto" onPress={addPhoto} />;
}
