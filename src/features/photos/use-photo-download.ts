import { useState } from 'react';
import { Alert } from 'react-native';

import { RETRY_HINT } from '@/shared/utils/failure-message';

import { savePhotoToGallery } from './save-to-gallery';

const FAILURE = 'No se pudo descargar la foto';

function failureHint(error: unknown) {
  const isDenied = error instanceof Error && error.message === 'permission_denied';
  return isDenied ? 'Activa el permiso de galería en Ajustes e inténtalo de nuevo.' : RETRY_HINT;
}

export function usePhotoDownload(url: string | null) {
  const [isDownloading, setIsDownloading] = useState(false);

  async function download() {
    if (!url) {
      Alert.alert(FAILURE, 'Espera un momento e inténtalo de nuevo.');
      return;
    }
    setIsDownloading(true);
    try {
      await savePhotoToGallery(url);
      Alert.alert('Foto guardada', 'La foto quedó en la galería de tu teléfono.');
    } catch (error) {
      Alert.alert(FAILURE, failureHint(error));
    } finally {
      setIsDownloading(false);
    }
  }

  return { isDownloading, download };
}
