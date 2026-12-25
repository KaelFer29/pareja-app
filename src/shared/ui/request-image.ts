import { Alert } from 'react-native';

import {
  PermissionDeniedError,
  pickImages,
  type ImageSource,
  type LocalImage,
} from '@/shared/lib/image';

type RequestImageOptions = {
  title: string;
  square?: boolean;
};

type RequestImagesOptions = RequestImageOptions & {
  message?: string;
  limit?: number;
};

function chooseSource(title: string, message?: string) {
  return new Promise<ImageSource | null>((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Elegir de la galería', onPress: () => resolve('library') },
        { text: 'Tomar foto', onPress: () => resolve('camera') },
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(null) },
      ],
      { cancelable: true, onDismiss: () => resolve(null) },
    );
  });
}

export async function requestImages({
  title,
  message,
  square,
  limit,
}: RequestImagesOptions): Promise<LocalImage[]> {
  const source = await chooseSource(title, message);
  if (!source) return [];

  try {
    return await pickImages(source, { square, limit });
  } catch (error) {
    if (error instanceof PermissionDeniedError) {
      Alert.alert(
        'Falta un permiso',
        source === 'camera'
          ? 'Para tomar fotos, permite el acceso a la cámara en los ajustes del teléfono.'
          : 'Para elegir fotos, permite el acceso a tus fotos en los ajustes del teléfono.',
      );
      return [];
    }
    Alert.alert('No se pudo abrir la imagen', 'Inténtalo de nuevo.');
    return [];
  }
}

export async function requestImage(options: RequestImageOptions): Promise<LocalImage | null> {
  const [image] = await requestImages(options);
  return image ?? null;
}
