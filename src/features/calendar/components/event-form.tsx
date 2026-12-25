import { CalendarPlus } from 'lucide-react-native';
import { useState } from 'react';

import { useSaveDraft } from '@/shared/hooks/use-save-draft';
import { Button } from '@/shared/ui/button';
import { EditForm } from '@/shared/ui/edit-form';
import { Notice } from '@/shared/ui/notice';
import type { CouplePeople } from '@/shared/utils/couple-people';

import { copyToPhone } from '../copy-to-phone';
import { checkFields, draftOf, fieldsOf, type EventFields } from '../event-fields';
import { useCreateEvent, useDeleteEvent, useUpdateEvent } from '../hooks';
import type { CalendarEvent } from '../types';
import { EventDaysCard } from './event-days-card';
import { EventDetailsCard } from './event-details-card';
import { StreakBanner } from './streak-banner';

type EventFormProps = {
  coupleId: string;
  people: CouplePeople;
  event?: CalendarEvent;
  initialDay?: string;
};

export function EventForm({ coupleId, people, event, initialDay }: EventFormProps) {
  const [fields, setFields] = useState(() => fieldsOf(event, initialDay));
  const { canSave, endsBeforeFirstDay, endsBeforeStartTime } = checkFields(fields);
  const deleteEvent = useDeleteEvent();
  const { save, isSaving, saveFailed } = useSaveDraft({
    coupleId,
    id: event?.id,
    create: useCreateEvent(),
    update: useUpdateEvent(),
  });

  function change(changes: Partial<EventFields>) {
    setFields((current) => ({ ...current, ...changes }));
  }

  function submit() {
    const draft = draftOf(fields);
    if (draft) save(draft);
  }

  return (
    <EditForm
      item={{ article: 'el', noun: 'plan' }}
      canSave={canSave}
      isSaving={isSaving}
      saveFailed={saveFailed}
      onSave={submit}
      onRemove={event && ((callbacks) => deleteEvent.mutate(event.id, callbacks))}
      isRemoving={deleteEvent.isPending}
      actions={
        event && (
          <Button
            title="Agregar a mi calendario"
            variant="secondary"
            icon={CalendarPlus}
            onPress={() => copyToPhone(event)}
          />
        )
      }
    >
      {event?.outing_streak ? <StreakBanner streak={event.outing_streak} /> : null}
      <EventDaysCard fields={fields} people={people} isNew={!event} onChange={change} />
      <EventDetailsCard fields={fields} onChange={change} />
      {endsBeforeFirstDay && <Notice message="El último día no puede ser antes del primero." />}
      {endsBeforeStartTime && (
        <Notice message="La hora de término no puede ser antes del inicio." />
      )}
    </EditForm>
  );
}
