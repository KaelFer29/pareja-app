import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { TextArea } from '@/shared/ui/text-area';
import { TimeField } from '@/shared/ui/time-field';

import type { EventFields } from '../event-fields';

type EventDetailsCardProps = {
  fields: EventFields;
  onChange: (changes: Partial<EventFields>) => void;
};

export function EventDetailsCard({ fields, onChange }: EventDetailsCardProps) {
  const { startTime, endTime, details } = fields;

  return (
    <Card style={styles.card}>
      <View style={styles.times}>
        <TimeField
          label="Empieza"
          value={startTime}
          onChange={(time) => onChange({ startTime: time })}
          placeholder="Todo el día"
        />
        {startTime && (
          <TimeField
            label="Termina"
            value={endTime}
            onChange={(time) => onChange({ endTime: time })}
            placeholder="Opcional"
          />
        )}
      </View>
      <TextArea
        label="Notas"
        placeholder="Dirección, reserva o lo que quieran recordar"
        maxLength={2000}
        value={details}
        onChangeText={(text) => onChange({ details: text })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  times: {
    flexDirection: 'row',
    gap: spacing.sm + spacing.xs,
  },
});
