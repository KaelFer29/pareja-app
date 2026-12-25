import { useLocalSearchParams } from 'expo-router';
import { CalendarX } from 'lucide-react-native';

import { DateForm } from '@/features/dates/components/date-form';
import { useImportantDate } from '@/features/dates/hooks';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { ItemState } from '@/shared/ui/query-state';

export default function DateScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useImportantDate(id);

  return (
    <ItemState
      query={item}
      errorTitle="No se pudo cargar la fecha"
      missing={{ icon: CalendarX, title: 'Esta fecha ya no existe' }}
    >
      {(date) => (
        <FormKeyboardAvoiding>
          <DateForm coupleId={date.couple_id} item={date} />
        </FormKeyboardAvoiding>
      )}
    </ItemState>
  );
}
