import { useLocalSearchParams } from 'expo-router';
import { MapPinOff } from 'lucide-react-native';

import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { PlaceForm } from '@/features/places/components/place-form';
import { usePlace } from '@/features/places/hooks';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { ItemState } from '@/shared/ui/query-state';

export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useDismissNotificationsForPath(id ? `/places/${id}` : undefined);
  const query = usePlace(id);

  return (
    <ItemState
      query={query}
      errorTitle="No se pudo cargar el lugar"
      missing={{ icon: MapPinOff, title: 'Este lugar ya no existe' }}
    >
      {(place) => (
        <FormKeyboardAvoiding>
          <PlaceForm key={place.id} coupleId={place.couple_id} place={place} />
        </FormKeyboardAvoiding>
      )}
    </ItemState>
  );
}
