import { Alert } from 'react-native';

import { capitalize } from '@/shared/utils/capitalize';
import { withArticle, type ItemName } from '@/shared/utils/item-name';

import { alertFailure } from './alert-failure';

export type RemovalCallbacks = {
  onSuccess?: () => void;
  onError: () => void;
};

type ConfirmDeleteOptions = {
  item: ItemName;
  message?: string;
  remove: (callbacks: RemovalCallbacks) => void;
  onDeleted?: () => void;
};

export function confirmDelete({ item, message, remove, onDeleted }: ConfirmDeleteOptions) {
  const name = withArticle(item);

  Alert.alert(
    `Eliminar ${item.noun}`,
    message ?? `${capitalize(name)} se eliminará para los dos. No se puede deshacer.`,
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () =>
          remove({
            onSuccess: onDeleted,
            onError: () => alertFailure(`No se pudo eliminar ${name}`),
          }),
      },
    ],
  );
}
