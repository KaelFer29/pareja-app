import { useLocalSearchParams } from 'expo-router';

import { EventForm } from '@/features/calendar/components/event-form';
import { useCouple } from '@/features/couple/couple-provider';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';

export default function NewEventScreen() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);

  if (!couple) return null;

  return (
    <FormKeyboardAvoiding>
      <EventForm coupleId={couple.id} people={people} initialDay={day} />
    </FormKeyboardAvoiding>
  );
}
