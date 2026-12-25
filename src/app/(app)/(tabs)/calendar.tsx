import { useMemo } from 'react';

import { useCouple } from '@/features/couple/couple-provider';
import { CalendarView } from '@/features/calendar/components/calendar-view';
import { useEvents } from '@/features/calendar/hooks';
import { useImportantDates } from '@/features/dates/hooks';
import { usePet } from '@/features/pet/hooks';
import { QueryState } from '@/shared/ui/query-state';
import { Screen } from '@/shared/ui/screen';
import { withPetBirthday } from '@/shared/utils/pet';

export default function CalendarScreen() {
  const { couple, people } = useCouple();
  const events = useEvents(couple?.id);
  const dates = useImportantDates(couple?.id);
  const { data: pet } = usePet(couple?.id);
  const specials = useMemo(() => withPetBirthday(dates.data, pet), [dates.data, pet]);

  function refresh() {
    events.refetch();
    dates.refetch();
  }

  return (
    <Screen title="Calendario" subtitle="Sus planes juntos">
      <QueryState query={events} errorTitle="No se pudo cargar el calendario" onRetry={refresh}>
        {(plans) => (
          <CalendarView
            events={plans}
            specials={specials}
            people={people}
            refreshing={events.isRefetching || dates.isRefetching}
            onRefresh={refresh}
          />
        )}
      </QueryState>
    </Screen>
  );
}
