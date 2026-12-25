import { CalendarRange } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { DateField } from '@/shared/ui/date-field';
import { OwnerPicker } from '@/shared/ui/owner-picker';
import { TextField } from '@/shared/ui/text-field';
import { ToggleRow } from '@/shared/ui/toggle-row';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { parseDay } from '@/shared/utils/date';

import type { EventFields } from '../event-fields';

type EventDaysCardProps = {
  fields: EventFields;
  people: CouplePeople;
  isNew: boolean;
  onChange: (changes: Partial<EventFields>) => void;
};

export function EventDaysCard({ fields, people, isNew, onChange }: EventDaysCardProps) {
  const { title, ownerId, startsOn, endsOn, isMultiDay } = fields;

  return (
    <Card style={styles.card}>
      <TextField
        label="Plan"
        placeholder="Por ejemplo, Cena en nuestro lugar"
        maxLength={80}
        value={title}
        onChangeText={(text) => onChange({ title: text })}
        autoFocus={isNew}
      />
      <OwnerPicker people={people} value={ownerId} onChange={(id) => onChange({ ownerId: id })} />
      <DateField
        label={isMultiDay ? 'Desde' : 'Fecha'}
        value={startsOn}
        onChange={(day) => onChange({ startsOn: day })}
        placeholder="Elige la fecha"
      />
      {isMultiDay && (
        <DateField
          label="Hasta"
          value={endsOn}
          onChange={(day) => onChange({ endsOn: day })}
          placeholder="Elige el último día"
          minimumDate={startsOn ? parseDay(startsOn) : undefined}
        />
      )}
      <ToggleRow
        icon={CalendarRange}
        title="Dura varios días"
        description="Para viajes, vacaciones o escapadas."
        value={isMultiDay}
        onChange={(value) => onChange({ isMultiDay: value })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
