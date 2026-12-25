import { useLocalSearchParams } from 'expo-router';
import { CalendarX } from 'lucide-react-native';

import { EventForm } from '@/features/calendar/components/event-form';
import { useEvent } from '@/features/calendar/hooks';
import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { ItemState } from '@/shared/ui/query-state';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useDismissNotificationsForPath(id ? `/calendar/${id}` : undefined);
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);
  const query = useEvent(id);

  return (
    <ItemState
      query={query}
      errorTitle="No se pudo cargar el plan"
      missing={{ icon: CalendarX, title: 'Este plan ya no existe' }}
    >
      {(event) => (
        <FormKeyboardAvoiding>
          <EventForm
            key={event.updated_at}
            coupleId={event.couple_id}
            people={people}
            event={event}
          />
        </FormKeyboardAvoiding>
      )}
    </ItemState>
  );
}
