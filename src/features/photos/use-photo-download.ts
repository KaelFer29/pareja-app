import { useState } from 'react';
import { Alert } from 'react-native';

import { RETRY_HINT } from '@/shared/utils/failure-message';

import { savePhotosToGallery } from './save-to-gallery';
import type { PhotoImage } from './types';

const ONE_PHOTO = {
  failure: 'No se pudo descargar la foto',
  title: 'Foto guardada',
  message: 'La foto quedó en la galería de tu teléfono.',
};

const SEVERAL_PHOTOS = {
  failure: 'No se pudieron descargar las fotos',
  title: 'Fotos guardadas',
  message: 'Las fotos quedaron en la galería de tu teléfono.',
};

function failureHint(error: unknown) {
  const isDenied = error instanceof Error && error.message === 'permission_denied';
  return isDenied ? 'Activa el permiso de galería en Ajustes e inténtalo de nuevo.' : RETRY_HINT;
}

export function usePhotoDownload(images: PhotoImage[]) {
  const [isDownloading, setIsDownloading] = useState(false);
  const wording = images.length > 1 ? SEVERAL_PHOTOS : ONE_PHOTO;

  async function download() {
    const urls = images.flatMap(({ url }) => (url ? [url] : []));
    if (urls.length < images.length) {
      Alert.alert(wording.failure, 'Espera un momento e inténtalo de nuevo.');
      return;
    }
    setIsDownloading(true);
    try {
      await savePhotosToGallery(urls);
      Alert.alert(wording.title, wording.message);
    } catch (error) {
      Alert.alert(wording.failure, failureHint(error));
    } finally {
      setIsDownloading(false);
    }
  }

  return { isDownloading, download };
}
