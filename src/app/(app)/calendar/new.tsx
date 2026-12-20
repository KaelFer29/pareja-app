import { useLocalSearchParams } from 'expo-router';

import { EventForm } from '@/features/calendar/components/event-form';
import { useEventPeople } from '@/features/calendar/people';
import { useCouple } from '@/features/couple/couple-provider';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';

export default function NewEventScreen() {
  const { day } = useLocalSearchParams<{ day?: string }>();
  const { couple, partner } = useCouple();
  const people = useEventPeople(couple?.members, partner?.user_id);

  if (!couple) return null;

  return (
    <FormKeyboardAvoiding>
      <EventForm coupleId={couple.id} people={people} initialDay={day} />
    </FormKeyboardAvoiding>
  );
}
